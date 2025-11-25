import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { useAuthStore } from "../stores/authStore";

const Home: React.FC = () => {
  const navigate = useNavigate();
  const { username, login } = useAuthStore();
  const [roomId, setRoomId] = useState("");
  const [nameInput, setNameInput] = useState("");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (nameInput.trim()) {
      login(nameInput.trim());
    }
  };

  const createMeeting = () => {
    const generateSegment = (length: number) =>
      Math.random()
        .toString(36)
        .substring(2, 2 + length);

    const id = `${generateSegment(3)}-${generateSegment(4)}-${generateSegment(
      3
    )}`;
    navigate(`/room/${id}`);
  };

  const joinMeeting = (e: React.FormEvent) => {
    e.preventDefault();
    if (roomId.trim()) {
      navigate(`/room/${roomId}`);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-grid-slate-200/50 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))] dark:bg-grid-slate-800/50 dark:[mask-image:linear-gradient(0deg,rgba(255,255,255,0.1),rgba(255,255,255,0.5))]" />

      <div className="w-full max-w-md space-y-8 relative z-10">
        <div className="text-center space-y-2">
          <div className="mx-auto w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-6 shadow-sm">
            <Video className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-foreground">
            Premium Video
          </h1>
          <p className="text-muted-foreground text-lg">
            Crystal clear video conferencing for professionals.
          </p>
        </div>

        {!username ? (
          // Login / Onboarding Card
          <Card className="border-border/50 shadow-xl bg-card/50 backdrop-blur-sm">
            <CardContent className="pt-6 space-y-4">
              <div className="text-center mb-4">
                <h2 className="text-xl font-semibold">Welcome!</h2>
                <p className="text-sm text-muted-foreground">
                  Please enter your name to get started.
                </p>
              </div>
              <form onSubmit={handleLogin} className="space-y-4">
                <Input
                  placeholder="Your Name"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="h-12 text-lg bg-background/50"
                  autoFocus
                />
                <Button
                  type="submit"
                  className="w-full h-12 text-lg font-medium shadow-lg shadow-primary/20 transition-all hover:scale-[1.02]"
                  disabled={!nameInput.trim()}
                >
                  Continue
                </Button>
              </form>
            </CardContent>
          </Card>
        ) : (
          // Main Controls Card
          <Card className="border-border/50 shadow-xl bg-card/50 backdrop-blur-sm">
            <CardContent className="pt-6 space-y-4">
              <div className="text-center mb-2">
                <p className="text-sm text-muted-foreground">
                  Logged in as{" "}
                  <span className="font-semibold text-foreground">
                    {username}
                  </span>
                </p>
              </div>
              <div className="space-y-2">
                <Button
                  onClick={createMeeting}
                  className="w-full h-12 text-lg font-medium shadow-lg shadow-primary/20 transition-all hover:scale-[1.02]"
                >
                  <Video className="mr-2 h-5 w-5" />
                  New Meeting
                </Button>
              </div>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-border" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-2 text-muted-foreground">
                    Or join with code
                  </span>
                </div>
              </div>

              <div className="flex space-x-2">
                <Input
                  placeholder="xxx-xxxx-xxx"
                  value={roomId}
                  onChange={(e) => setRoomId(e.target.value)}
                  className="h-12 text-lg bg-background/50"
                />
                <Button
                  onClick={joinMeeting}
                  variant="secondary"
                  className="h-12 px-6 font-medium transition-all hover:bg-secondary/80"
                  disabled={!roomId}
                >
                  Join
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="text-center text-sm text-muted-foreground">
          <p>Secure • Fast • Crystal Clear</p>
        </div>
      </div>
    </div>
  );
};

export default Home;
