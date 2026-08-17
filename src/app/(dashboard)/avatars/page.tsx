import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Settings, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { getAvatars } from "@/lib/avatar-db";
import Image from "next/image";

export default async function AvatarsPage() {
  const avatars = await getAvatars();

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My Avatars</h1>
          <p className="text-muted-foreground mt-2">Manage your AI teaching personas.</p>
        </div>
        <Link href="/avatars/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Create New Avatar
          </Button>
        </Link>
      </div>

      {avatars.length === 0 ? (
        <div className="text-center py-20 bg-muted/20 rounded-lg border-2 border-dashed">
          <h2 className="text-xl font-semibold mb-2">No avatars yet</h2>
          <p className="text-muted-foreground mb-6">Create your first AI teaching persona to get started.</p>
          <Link href="/avatars/new">
            <Button>
              <Plus className="mr-2 h-4 w-4" /> Create Avatar
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {avatars.map((avatar) => (
            <Card key={avatar.id} className="overflow-hidden flex flex-col">
              <div className="aspect-[3/4] bg-muted relative flex items-center justify-center overflow-hidden">
                {avatar.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={avatar.imageUrl} alt={avatar.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="text-muted-foreground/50 flex flex-col items-center">
                     <div className="w-24 h-24 rounded-full bg-primary/20 mb-4 flex items-center justify-center text-primary font-bold text-3xl">
                       {avatar.name.charAt(0).toUpperCase()}
                     </div>
                     <span>Preview</span>
                  </div>
                )}
              </div>
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-xl">{avatar.name}</CardTitle>
                    <div className="text-sm text-muted-foreground mt-1">Voice: {avatar.voice}</div>
                  </div>
                  <Badge variant="default" className="bg-green-500/10 text-green-600 hover:bg-green-500/20 border-0">
                    {avatar.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground pb-4">
                Created: {new Date(avatar.createdAt).toLocaleDateString()}
              </CardContent>
              <CardFooter className="flex justify-between border-t p-4 mt-auto">
                <Button variant="outline" size="sm" className="w-full mr-2">Use Avatar</Button>
                <div className="flex gap-2">
                  <Button variant="ghost" size="icon" className="h-9 w-9">
                    <Settings className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-9 w-9 text-destructive hover:text-destructive hover:bg-destructive/10">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
