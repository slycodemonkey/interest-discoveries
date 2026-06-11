import asyncio
import os
import time
import wave
import logging
import jwt
from livekit import rtc
from livekit.agents import Agent, AgentSession, JobContext, WorkerOptions, WorkerType, cli, RoomOutputOptions
from livekit.plugins import bey, elevenlabs

logger = logging.getLogger("bey-avatar-example")
logging.getLogger("livekit.agents.agent_activity").setLevel(logging.DEBUG)
logging.getLogger("livekit.agents.tts").setLevel(logging.DEBUG)
logging.getLogger("livekit.agents").setLevel(logging.DEBUG)
logging.getLogger("livekit.agents.voice").setLevel(logging.DEBUG)
logger.setLevel(logging.DEBUG)

# -------------------------
# Token generator (manual JWT)
# -------------------------
def create_token(room_name: str, identity: str) -> str:
    api_key = os.environ["LIVEKIT_API_KEY"]
    api_secret = os.environ["LIVEKIT_API_SECRET"]

    now = int(time.time())
    exp = now + 600  # 10 minutes

    payload = {
        "iss": api_key,
        "sub": identity,
        "exp": exp,
        "video": {
            "roomJoin": True,
            "roomCreate": True,   # allow creating if room doesn’t exist yet
            "room": room_name,
            "canPublish": True,
            "canSubscribe": True,
            "canPublishData": True,
        },
    }

    return jwt.encode(payload, api_secret, algorithm="HS256")


# -------------------------
# Publish audio from a .wav file
# -------------------------
async def publish_audio(room: rtc.Room, filepath: str):
    wf = wave.open(filepath, "rb")

    channels = wf.getnchannels()
    sample_rate = wf.getframerate()
    sampwidth = wf.getsampwidth()  # usually 2 (16-bit PCM)

    source = rtc.AudioSource(sample_rate=sample_rate, num_channels=channels)
    track = rtc.LocalAudioTrack.create_audio_track("file-audio", source)

    await room.local_participant.publish_track(track)
    print("🎤 Published audio track")

    frame_size = 960  # ~20ms @ 48kHz mono
    while True:
        data = wf.readframes(frame_size)
        if not data:
            break

        samples_per_channel = len(data) // (sampwidth * channels)

        frame = rtc.AudioFrame(
            data=data,
            sample_rate=sample_rate,
            num_channels=channels,
            samples_per_channel=samples_per_channel,
        )

        await source.capture_frame(frame)

        await asyncio.sleep(frame_size / sample_rate)

    wf.close()
    print("✅ Finished playing audio")

# -------------------------
# Main worker entrypoint
# -------------------------
async def entrypoint(ctx: JobContext):
    # room = rtc.Room()
    await ctx.connect()
    room = ctx.room

    # synchronous callback for .on()
    def on_connected():
        print(f"✅ Connected to room {room.name} as {room.local_participant.identity}")

    # synchronous callback for .on()
    def on_disconnected():
        print(f"✅ Disconnected from room {room.name} as {room.local_participant.identity}")

    @room.on("participant_connected")
    def on_participant_connected(p):
        logger.info(f"👤 participant connected: {p.identity}")
        # enumerate current publications if exposed by your SDK version
        pubs = []
        if hasattr(p, "get_track_publications"):
            pubs = p.get_track_publications()  # often a dict-like
            if isinstance(pubs, dict):
                pubs = pubs.values()
        elif hasattr(p, "track_publications"):
            pubs = p.track_publications.values()  # some versions
        for pub in pubs:
            logger.info(f"  📡 publication: kind={getattr(pub, 'kind', '?')} sid={getattr(pub, 'sid', '?')}")

    @room.on("data_received")
    def on_data_received(data, **kwargs):
        logger.info("Type: %s,", type(data))
        msg = data.data.decode("utf-8")
        async def avatar_speak():
            try:
                await room.local_participant.publish_data(
                    b"AVATAR_SPEAKING_START",
                    reliable=True,
                )
                handle = session.say(msg, allow_interruptions=False)
                logger.info("Say returned handle: %s", handle)
                await handle.wait_for_playout()

                await room.local_participant.publish_data(
                    b"AVATAR_SPEAKING_END",
                    reliable=True,
                )
                logger.info("Speech playout finished.")
            except Exception as e:
                logger.error(f"Avatar speak failed: {e}")

        # schedule the async speech task
        asyncio.create_task(avatar_speak())

    @room.on("local_track_published")
    def on_local_track_published(pub):
        logger.info("📡 Local track published: kind=%s, name=%s, sid=%s",
                    getattr(pub, "kind", "?"), getattr(pub, "name", "?"), getattr(pub, "sid", "?"))

    @room.on("track_subscribed")
    def on_track_subscribed(track, pub, participant):
        logger.info("🔔 WE subscribed to %s from %s (source=%s, sid=%s)",
                    getattr(track, "kind", "?"), participant.identity,
                    getattr(pub, "source", "?"), getattr(pub, "track_sid", "?"))

    @room.on("track_unsubscribed")
    def on_track_unsubscribed(track, pub, participant):
        logger.info("🔕 WE unsubscribed from %s of %s", getattr(track, "kind", "?"), participant.identity)


    @room.on("track_published")
    def on_track_published(publication, participant):
        logger.info(
            f"🆕 track published by {participant.identity}: "
            f"kind={getattr(publication, 'kind', '?')} "
            f"source={getattr(publication, 'source', '?')}"
        )
        if participant.identity == "bey-avatar-agent" and publication.kind == rtc.TrackKind.KIND_AUDIO:
            # Add this check
            for pub in room.local_participant.track_publications.values():
                logger.info("Local pub: kind=%s source=%s", pub.kind, pub.source)



    room.on("connected", on_connected)
    room.on("disconnected", on_disconnected)

    room.on("participant_connected", on_participant_connected)
    room.on("track_published", on_track_published)
    room.on("local_track_published", on_local_track_published)
    room.on("track_subscribed", on_track_subscribed)
    room.on("track_unsubscribed", on_track_unsubscribed)

    tts = elevenlabs.TTS(
        encoding="mp3_44100_192",   # instead of mp3
        voice_id="DGTOOUoGpoP6UZ9uSWfA",
        api_key=os.getenv("ELEVEN_API_KEY", ""),   # or leave None if the plugin reads from env
        model="eleven_multilingual_v2",             # or another supported model
    )
    logger.info(f"🔊 ElevenLabs TTS created: {tts}")

    # Agent session with LLM backend
    session = AgentSession(
        tts=tts,
        resume_false_interruption=False,
    )

    print("🔑 Connecting to LiveKit...")

    if room.isconnected:
        print(f"✅ Connected to room {room.name} as {room.local_participant.identity}")
        logging.getLogger("livekit.plugins.elevenlabs").setLevel(logging.DEBUG)
        logger.info(f"ELEVENLABS_API_KEY present? {os.getenv('ELEVENLABS_API_KEY')}")

        # Beyond Presence avatar
        avatar_id = "b9be11b8-89fb-4227-8f86-4a881393cbdb"
        logger.info(f"🎭 Started Beyond Presence avatar: {avatar_id}")
        logger.info("Session audio output: %s", session.output.audio)
        logger.info("Has start method? %s", hasattr(session.output.audio, "start"))  # sanity check

        bey_avatar = bey.AvatarSession(avatar_id=avatar_id)
        await bey_avatar.start(session, room=room)
        logger.info(f"🎭 Local Participant Identity: {ctx.token_claims().identity}")

        # Agent logic
        await session.start(
            agent=Agent(instructions="Say anything I tell you"),
            room=room, # audio is forwarded to the avatar, so we disable room audio output
            room_output_options=RoomOutputOptions(audio_enabled=False),
        )

        print("TTS in session:", type(session.tts))   # sanity check
        logger.info("🤖 Agent session started")
    else:
        print("❌ Still not connected (unexpected)")

    # Keep the process alive
    await asyncio.Event().wait()


if __name__ == "__main__":
    cli.run_app(
        WorkerOptions(
            entrypoint_fnc=entrypoint,
            worker_type=WorkerType.ROOM,
            agent_name="avatar-agent",
        )
    )
