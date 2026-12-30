import ReactNativeBlobUtil from 'react-native-blob-util';
import { createId } from '@/utils/ids';

function photoDirectory(): string {
  return `${ReactNativeBlobUtil.fs.dirs.DocumentDir}/cooknote`;
}

async function ensureDirectory(): Promise<string> {
  const directory = photoDirectory();
  if (!(await ReactNativeBlobUtil.fs.isDir(directory))) {
    await ReactNativeBlobUtil.fs.mkdir(directory);
  }
  return directory;
}

const toPath = (uri: string) =>
  uri.startsWith('file://') ? uri.slice('file://'.length) : uri;

/** Copie une photo temporaire dans le dossier de documents de l'application. */
export async function persistPhoto(sourceUri: string): Promise<string> {
  const directory = await ensureDirectory();
  const destination = `${directory}/${createId('photo')}.jpg`;
  await ReactNativeBlobUtil.fs.cp(toPath(sourceUri), destination);
  return `file://${destination}`;
}

/** Supprime uniquement les fichiers que l'application a elle-même copiés. */
export async function deletePhoto(
  uri: string | null | undefined,
): Promise<void> {
  if (!uri || !toPath(uri).startsWith(`${photoDirectory()}/`)) {
    return;
  }
  try {
    await ReactNativeBlobUtil.fs.unlink(toPath(uri));
  } catch {
    // Fichier déjà absent : rien à faire.
  }
}

export async function writeTextFile(
  filename: string,
  contents: string,
): Promise<string> {
  const directory = await ensureDirectory();
  const destination = `${directory}/${filename}`;
  await ReactNativeBlobUtil.fs.writeFile(destination, contents, 'utf8');
  return destination;
}
