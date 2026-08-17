"use client";

import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Camera, Upload, ArrowRight, ArrowLeft, CheckCircle2, UserCircle, X, RefreshCw, Trash2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function NewAvatarPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [progress, setProgress] = useState(0);
  
  // Form State
  const [name, setName] = useState("");
  const [voice, setVoice] = useState("Matthew (US)");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  // Camera State
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Cleanup object URLs on unmount
  useEffect(() => {
    return () => {
      if (imagePreview && imagePreview.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }
      stopCamera();
    };
  }, [imagePreview]);

  const handleNextStep1 = () => {
    setError(null);
    if (!name.trim()) {
      setError("Please enter an avatar name");
      return;
    }
    setStep(2);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate type
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setError("Unsupported image format. Please use JPG, PNG, or WEBP.");
      return;
    }

    // Validate size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError("Image is too large. Maximum size is 5MB.");
      return;
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const startCamera = async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsCameraOpen(true);
      }
    } catch (err) {
      console.error("Camera error:", err);
      setError("Could not access camera. Please allow camera permissions.");
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraOpen(false);
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((blob) => {
          if (blob) {
            const file = new File([blob], `capture_${Date.now()}.jpg`, { type: 'image/jpeg' });
            setImageFile(file);
            setImagePreview(URL.createObjectURL(file));
            stopCamera();
          }
        }, 'image/jpeg', 0.9);
      }
    }
  };

  const clearImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async () => {
    if (!imageFile) {
      setError("Please upload or take a photo.");
      return;
    }

    setError(null);
    setStep(3); // Move to loading state

    // Animate progress smoothly while we wait
    let p = 0;
    const progressInterval = setInterval(() => {
      p += 5;
      if (p > 90) clearInterval(progressInterval);
      setProgress(p);
    }, 200);

    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("voice", voice);
      formData.append("image", imageFile);

      const res = await fetch("/api/avatars", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      
      clearInterval(progressInterval);

      if (!res.ok) {
        throw new Error(data.error || "Failed to create avatar");
      }

      setProgress(100);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected error occurred");
      setStep(2); // Go back so user can retry
      setProgress(0);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 pt-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Create New Avatar</h1>
        <p className="text-muted-foreground mt-2">Design your personalized AI teaching persona.</p>
      </div>

      <div className="flex justify-between mb-8 relative">
        <div className="absolute top-1/2 left-0 w-full h-1 bg-muted -z-10 -translate-y-1/2"></div>
        <div className="absolute top-1/2 left-0 h-1 bg-primary -z-10 -translate-y-1/2 transition-all duration-300" style={{ width: `${((step - 1) / 2) * 100}%` }}></div>
        
        {[1, 2, 3].map((i) => (
          <div key={i} className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-colors ${step >= i ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground border-2 border-background'}`}>
            {i}
          </div>
        ))}
      </div>

      <Card>
        <CardHeader>
          {step === 1 && (
            <>
              <CardTitle>Basic Details</CardTitle>
              <CardDescription>Give your avatar a name and select a voice profile.</CardDescription>
            </>
          )}
          {step === 2 && (
            <>
              <CardTitle>Upload Photo</CardTitle>
              <CardDescription>Upload a clear, front-facing photo for the AI to analyze.</CardDescription>
            </>
          )}
          {step === 3 && (
            <>
              <CardTitle>Generating Avatar</CardTitle>
              <CardDescription>Please wait while our AI creates your avatar model.</CardDescription>
            </>
          )}
        </CardHeader>
        
        <CardContent>
          {error && (
            <div className="bg-destructive/10 text-destructive p-3 rounded-md mb-4 text-sm font-medium">
              {error}
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Avatar Name</Label>
                <Input 
                  id="name" 
                  placeholder="e.g. Professor Smith" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2 pt-4">
                <Label>Select Voice</Label>
                <div className="grid grid-cols-2 gap-4">
                  <div 
                    className={`border-2 rounded-lg p-4 cursor-pointer transition-colors ${voice === "Custom (Clone)" ? "border-primary bg-primary/5" : "border-input hover:bg-muted/50"}`}
                    onClick={() => setVoice("Custom (Clone)")}
                  >
                    <div className="font-medium">My Voice (Clone)</div>
                    <div className="text-sm text-muted-foreground">Custom voice profile</div>
                  </div>
                  <div 
                    className={`border-2 rounded-lg p-4 cursor-pointer transition-colors ${voice === "Matthew (US)" ? "border-primary bg-primary/5" : "border-input hover:bg-muted/50"}`}
                    onClick={() => setVoice("Matthew (US)")}
                  >
                    <div className="font-medium">Matthew</div>
                    <div className="text-sm text-muted-foreground">Standard US Male</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4 py-4">
              {isCameraOpen ? (
                <div className="space-y-4">
                  <div className="relative rounded-lg overflow-hidden bg-black aspect-video flex items-center justify-center">
                    <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                  </div>
                  <div className="flex justify-center gap-4">
                    <Button variant="outline" onClick={stopCamera}>Cancel</Button>
                    <Button onClick={capturePhoto}>
                      <Camera className="mr-2 h-4 w-4" /> Capture Photo
                    </Button>
                  </div>
                </div>
              ) : imagePreview ? (
                <div className="space-y-4 flex flex-col items-center">
                  <div className="relative w-64 h-64 rounded-full overflow-hidden border-4 border-muted">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                  <div className="flex gap-2 text-sm text-muted-foreground items-center">
                    <span>{imageFile?.name || "Captured Photo"}</span>
                    <span>({imageFile ? (imageFile.size / 1024 / 1024).toFixed(2) : "0"} MB)</span>
                  </div>
                  <div className="flex gap-4">
                    <Button variant="outline" onClick={clearImage}>
                      <Trash2 className="mr-2 h-4 w-4" /> Remove
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-6">
                  <div 
                    className="border-2 border-dashed rounded-lg p-8 flex flex-col items-center justify-center text-center space-y-4 hover:bg-muted/50 transition-colors cursor-pointer aspect-square relative"
                  >
                    <input 
                      type="file" 
                      ref={fileInputRef}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      accept="image/jpeg, image/png, image/webp"
                      onChange={handleFileSelect}
                    />
                    <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                      <Upload className="w-8 h-8" />
                    </div>
                    <div>
                      <h3 className="font-medium">Upload Image</h3>
                      <p className="text-sm text-muted-foreground mt-1">JPG, PNG, WEBP</p>
                    </div>
                  </div>
                  <div 
                    className="border-2 border-dashed rounded-lg p-8 flex flex-col items-center justify-center text-center space-y-4 hover:bg-muted/50 transition-colors cursor-pointer aspect-square"
                    onClick={startCamera}
                  >
                    <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                      <Camera className="w-8 h-8" />
                    </div>
                    <div>
                      <h3 className="font-medium">Take Photo</h3>
                      <p className="text-sm text-muted-foreground mt-1">Use your camera</p>
                    </div>
                  </div>
                </div>
              )}
              
              {/* Hidden canvas for camera captures */}
              <canvas ref={canvasRef} className="hidden" />

              <div className="bg-muted/50 p-4 rounded-lg flex items-start gap-3 mt-4">
                <UserCircle className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                <div className="text-sm">
                  <p className="font-medium">Photo Guidelines:</p>
                  <ul className="list-disc list-inside text-muted-foreground mt-1 space-y-1">
                    <li>Look directly at the camera</li>
                    <li>Ensure good, even lighting on your face</li>
                    <li>Keep a neutral or slight smiling expression</li>
                    <li>Avoid hats, sunglasses, or hands near the face</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="py-12 space-y-8 flex flex-col items-center justify-center text-center">
              <div className="relative w-32 h-32">
                <div className="absolute inset-0 border-4 border-muted rounded-full"></div>
                <div 
                  className={`absolute inset-0 border-4 rounded-full border-t-transparent ${progress === 100 ? 'border-green-500' : 'border-primary animate-spin'}`}
                  style={{ animationDuration: '3s' }}
                ></div>
                <div className="absolute inset-2 bg-muted rounded-full flex items-center justify-center overflow-hidden">
                  {imagePreview ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={imagePreview} alt="Avatar Profile" className="w-full h-full object-cover opacity-80" />
                  ) : (
                    <UserCircle className="w-16 h-16 text-muted-foreground/50" />
                  )}
                </div>
              </div>
              
              <div className="w-full max-w-md space-y-2">
                <div className="flex justify-between text-sm font-medium">
                  <span>{progress < 100 ? "Analyzing face and saving profile..." : "Avatar creation complete!"}</span>
                  <span>{progress}%</span>
                </div>
                <Progress value={progress} className="h-2" />
              </div>

              {progress === 100 && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-green-600 bg-green-50 px-4 py-2 rounded-full dark:bg-green-900/20 dark:text-green-400">
                    <CheckCircle2 className="w-5 h-5" />
                    <span className="font-medium">Your avatar profile has been created successfully!</span>
                  </div>
                  <p className="text-sm text-muted-foreground max-w-sm text-center">
                    Avatar provider is currently using local mock storage. Your photo is saved, but actual talking-avatar generation will require configuring an external video provider later.
                  </p>
                </div>
              )}
            </div>
          )}
        </CardContent>

        <CardFooter className="flex justify-between border-t p-6">
          {step > 1 && step < 3 && !isCameraOpen ? (
            <Button variant="outline" onClick={() => setStep(step - 1)}>
              <ArrowLeft className="mr-2 h-4 w-4" /> Back
            </Button>
          ) : (
            <div></div> // Empty div to keep alignment
          )}
          
          {step === 1 ? (
            <Button onClick={handleNextStep1}>
              Next Step <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          ) : step === 2 && !isCameraOpen ? (
            <Button onClick={handleSubmit} disabled={!imageFile}>
              Create Avatar <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          ) : progress === 100 ? (
             <Link href="/avatars">
                <Button>Go to My Avatars</Button>
             </Link>
          ) : step === 3 ? (
            <Button disabled>
              <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
              Processing...
            </Button>
          ) : (
            <div></div> // While camera is open
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
