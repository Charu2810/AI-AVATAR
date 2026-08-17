import fs from 'fs/promises';
import path from 'path';

export interface AvatarProfile {
  id: string;
  name: string;
  voice: string;
  imageUrl: string | null;
  status: 'processing' | 'ready' | 'error';
  createdAt: string;
  provider: string;
}

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'avatars.json');

async function ensureDb() {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    try {
      await fs.access(DB_FILE);
    } catch {
      await fs.writeFile(DB_FILE, JSON.stringify([]), 'utf-8');
    }
  } catch (error) {
    console.error('Failed to initialize avatar DB:', error);
  }
}

export async function getAvatars(): Promise<AvatarProfile[]> {
  await ensureDb();
  try {
    const data = await fs.readFile(DB_FILE, 'utf-8');
    return JSON.parse(data) as AvatarProfile[];
  } catch (error) {
    console.error('Failed to read avatars:', error);
    return [];
  }
}

export async function createAvatar(avatar: Omit<AvatarProfile, 'id' | 'createdAt'>): Promise<AvatarProfile> {
  await ensureDb();
  const avatars = await getAvatars();
  
  const newAvatar: AvatarProfile = {
    ...avatar,
    id: `avatar_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
    createdAt: new Date().toISOString()
  };
  
  avatars.push(newAvatar);
  await fs.writeFile(DB_FILE, JSON.stringify(avatars, null, 2), 'utf-8');
  
  return newAvatar;
}

export async function deleteAvatar(id: string): Promise<boolean> {
  await ensureDb();
  const avatars = await getAvatars();
  const newAvatars = avatars.filter(a => a.id !== id);
  if (avatars.length === newAvatars.length) return false;
  
  await fs.writeFile(DB_FILE, JSON.stringify(newAvatars, null, 2), 'utf-8');
  return true;
}
