// Types for village-pack.js, for the games written in TypeScript. Copied with it, byte for byte.

export const PACK_APP: 'familyhub-pack';
export const PACK_VERSION: number;
export const HOME_KEY: 'fh-home';

export interface PackGame {
  id: string;
  name: string;
  local: string[];
  dbs: string[];
}
export const GAMES: PackGame[];

export class PackError extends Error {}

export interface PackedGame {
  id: string;
  name: string;
  summary: string;
}

export interface Packed {
  blob: Blob;
  name: string;
  made: Date;
  games: PackedGame[];
}

export function villageHome(): string | null;
export function when(d: Date): string;
export function describe(id: string, data: unknown): string;
export function pack(options?: { kind?: 'move' | 'backup'; only?: string[] | null }): Promise<Packed | null>;
export function offerFile(blob: Blob, name: string): Promise<'shared' | 'cancelled' | 'downloaded'>;
