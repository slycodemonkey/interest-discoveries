"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Settings, Heart, Zap, Shield, Search, User, Mic } from "lucide-react"

export type GameMode = "speed-dating" | "introvert-discovery"

interface GameSettings {
  difficulty: "demo" | "easy" | "normal" | "hard"
  startingEngagement: number
  gameMode: GameMode
  enableAvatar: boolean
  enableVoiceInput: boolean
}

interface GameSettingsProps {
  settings: GameSettings
  onSettingsChange: (settings: GameSettings) => void
  onStartGame: () => void
}

export function GameSettings({ settings, onSettingsChange, onStartGame }: GameSettingsProps) {
  const gameModeOptions = {
    "speed-dating": {
      name: "Speed Dating",
      description: "Keep your date engaged to win their heart",
      objective: "Maintain high engagement to get a second date",
      icon: <Heart className="w-4 h-4" />,
      color: "bg-pink-500/20 text-pink-400",
      details: "Fast-paced conversation focused on chemistry and connection",
    },
    "introvert-discovery": {
      name: "Interest Discovery",
      description: "Uncover the shy person's hidden interests",
      objective: "Discover all their secret interests to connect",
      icon: <Search className="w-4 h-4" />,
      color: "bg-purple-500/20 text-purple-400",
      details: "Patient exploration to find what makes them passionate",
    },
  }

  const difficultyOptions = {
    demo: {
      name: "Demo",
      description: "Fixed interests for demonstration",
      startingEngagement: 60,
      color: "bg-purple-500/20 text-purple-400",
      icon: <Shield className="w-4 h-4" />,
      details: "Uses a fixed set of interests for consistent demos",
    },
    easy: {
      name: "Easy",
      description: "Higher starting engagement, more forgiving",
      startingEngagement: 60,
      color: "bg-green-500/20 text-green-400",
      icon: <Shield className="w-4 h-4" />,
      details: "Slower engagement decay, higher threshold before leaving",
    },
    normal: {
      name: "Normal",
      description: "Balanced conversation challenge",
      startingEngagement: 55,
      color: "bg-blue-500/20 text-blue-400",
      icon: <Heart className="w-4 h-4" />,
      details: "Standard engagement mechanics and sensitivity",
    },
    hard: {
      name: "Hard",
      description: "Lower starting engagement, very sensitive",
      startingEngagement: 40,
      color: "bg-red-500/20 text-red-400",
      icon: <Zap className="w-4 h-4" />,
      details: "Faster engagement decay, leaves conversation quickly",
    },
  }

  const handleDifficultyChange = (difficulty: "demo" | "easy" | "normal" | "hard") => {
    const option = difficultyOptions[difficulty]
    onSettingsChange({
      ...settings,
      difficulty,
      startingEngagement: option.startingEngagement,
    })
  }

  const handleGameModeChange = (gameMode: GameMode) => {
    onSettingsChange({
      ...settings,
      gameMode,
    })
  }

  const handleAvatarToggle = (enableAvatar: boolean) => {
    onSettingsChange({
      ...settings,
      enableAvatar,
    })
  }

  const handleVoiceInputToggle = (enableVoiceInput: boolean) => {
    onSettingsChange({
      ...settings,
      enableVoiceInput,
    })
  }

  return (
    <Card className="p-6 max-w-md mx-4 backdrop-blur-sm bg-card/80 max-h-[90vh] overflow-y-auto">
      <div className="flex items-center gap-2 mb-4">
        <Settings className="w-5 h-5 text-primary" />
        <h2 className="text-xl font-bold">Game Settings</h2>
      </div>

      <div className="space-y-6 overflow-y-auto">
        <div>
          <Label className="text-sm font-medium mb-3 block">Game Mode</Label>
          <RadioGroup value={settings.gameMode} onValueChange={handleGameModeChange} className="space-y-3">
            {Object.entries(gameModeOptions).map(([key, option]) => (
              <div key={key} className="flex items-center space-x-3">
                <RadioGroupItem value={key} id={`mode-${key}`} />
                <Label htmlFor={`mode-${key}`} className="flex-1 cursor-pointer">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={`p-1 rounded ${option.color}`}>{option.icon}</div>
                      <div>
                        <div className="font-medium">{option.name}</div>
                        <div className="text-xs text-muted-foreground">{option.description}</div>
                      </div>
                    </div>
                  </div>
                  <div className="text-xs text-muted-foreground mt-1 ml-6">{option.details}</div>
                </Label>
              </div>
            ))}
          </RadioGroup>
        </div>

        <div>
          <Label className="text-sm font-medium mb-3 block">Difficulty Level</Label>
          <RadioGroup value={settings.difficulty} onValueChange={handleDifficultyChange} className="space-y-3">
            {Object.entries(difficultyOptions).map(([key, option]) => (
              <div key={key} className="flex items-center space-x-3">
                <RadioGroupItem value={key} id={key} />
                <Label htmlFor={key} className="flex-1 cursor-pointer">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={`p-1 rounded ${option.color}`}>{option.icon}</div>
                      <div>
                        <div className="font-medium">{option.name}</div>
                        <div className="text-xs text-muted-foreground">{option.description}</div>
                      </div>
                    </div>
                    <div className="text-right text-xs text-muted-foreground">
                      <div>{option.startingEngagement}% start</div>
                    </div>
                  </div>
                  <div className="text-xs text-muted-foreground mt-1 ml-6">{option.details}</div>
                </Label>
              </div>
            ))}
          </RadioGroup>
        </div>

        <div>
          <Label className="text-sm font-medium mb-3 block">Avatar Settings</Label>
          <div className="flex items-center justify-between p-3 border rounded-lg">
            <div className="flex items-center gap-2">
              <div className="p-1 rounded bg-blue-500/20 text-blue-400">
                <User className="w-4 h-4" />
              </div>
              <div>
                <div className="font-medium text-sm">Enable Avatar</div>
                <div className="text-xs text-muted-foreground">Show AI character with voice and animations</div>
              </div>
            </div>
            <Switch checked={settings.enableAvatar} onCheckedChange={handleAvatarToggle} id="enable-avatar" />
          </div>
        </div>

        <div>
          <Label className="text-sm font-medium mb-3 block">Input Settings</Label>
          <div className="flex items-center justify-between p-3 border rounded-lg">
            <div className="flex items-center gap-2">
              <div className="p-1 rounded bg-green-500/20 text-green-400">
                <Mic className="w-4 h-4" />
              </div>
              <div>
                <div className="font-medium text-sm">Voice Input</div>
                <div className="text-xs text-muted-foreground">Speak your messages instead of typing</div>
              </div>
            </div>
            <Switch
              checked={settings.enableVoiceInput}
              onCheckedChange={handleVoiceInputToggle}
              id="enable-voice-input"
              defaultChecked={false}
            />
          </div>
        </div>

        <div className="pt-4 border-t border-border">
          <div className="flex items-center justify-between text-sm mb-4">
            <span>Selected Settings:</span>
            <div className="flex gap-2">
              <Badge variant="outline">{gameModeOptions[settings.gameMode].name}</Badge>
              <Badge variant="outline">{difficultyOptions[settings.difficulty].name}</Badge>
              <Badge variant={settings.enableAvatar ? "default" : "secondary"}>
                {settings.enableAvatar ? "Avatar On" : "Avatar Off"}
              </Badge>
              <Badge variant={settings.enableVoiceInput ? "default" : "secondary"}>
                {settings.enableVoiceInput ? "Voice On" : "Voice Off"}
              </Badge>
            </div>
          </div>
          <div className="text-center p-3 bg-muted/50 rounded mb-4">
            <div
              className={`w-8 h-8 mx-auto mb-2 rounded flex items-center justify-center ${gameModeOptions[settings.gameMode].color}`}
            >
              {gameModeOptions[settings.gameMode].icon}
            </div>
            <div className="font-medium text-sm mb-1">{gameModeOptions[settings.gameMode].objective}</div>
            <div className="text-xs text-muted-foreground">{gameModeOptions[settings.gameMode].details}</div>
          </div>
          <div className="text-center p-3 bg-muted/50 rounded">
            <Heart className="w-5 h-5 mx-auto mb-2 text-muted-foreground" />
            <div className="font-medium text-lg">{settings.startingEngagement}%</div>
            <div className="text-xs text-muted-foreground">Starting Engagement</div>
            <div className="text-xs text-muted-foreground mt-1">Game ends when engagement drops too low</div>
          </div>
        </div>

        <Button onClick={onStartGame} size="lg" className="w-full">
          Start Conversation
        </Button>
      </div>
    </Card>
  )
}
