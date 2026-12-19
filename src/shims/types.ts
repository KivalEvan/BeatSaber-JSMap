/**
 * Filesystem operations required by the `read` and `write` modules.
 */
export interface IShimsFileSystem {
   /**
    * Read a text file asynchronously.
    *
    * @throws {Error} Synchronously if the filesystem operation is unavailable.
    * @throws Rejects if reading the file fails.
    */
   readTextFile: (path: string) => Promise<string>;
   /**
    * Read a text file synchronously.
    *
    * @throws If the filesystem operation is unavailable or reading the file fails.
    */
   readTextFileSync: (path: string) => string;
   /**
    * Create or replace a text file asynchronously.
    *
    * @throws {Error} Synchronously if the filesystem operation is unavailable.
    * @throws Rejects if writing the file fails.
    */
   writeTextFile: (path: string, content: string) => Promise<void>;
   /**
    * Create or replace a text file synchronously.
    *
    * @throws If the filesystem operation is unavailable or writing the file fails.
    */
   writeTextFileSync: (path: string, content: string) => void;
   /**
    * Atomically replace a destination file asynchronously where supported.
    *
    * @throws {Error} Synchronously if the filesystem operation is unavailable.
    * @throws Rejects if renaming the file fails.
    */
   rename: (oldPath: string, newPath: string) => Promise<void>;
   /**
    * Atomically replace a destination file synchronously where supported.
    *
    * @throws If the filesystem operation is unavailable or renaming the file fails.
    */
   renameSync: (oldPath: string, newPath: string) => void;
   /**
    * Remove a non-directory entry asynchronously. Deno requires read permission.
    *
    * @throws {Error} Synchronously if the filesystem operation is unavailable.
    * @throws {Deno.errors.IsADirectory} Rejects in Deno if the path is a directory.
    * @throws Rejects if checking or removing the entry fails.
    */
   unlink: (path: string) => Promise<void>;
   /**
    * Remove a non-directory entry synchronously. Deno requires read permission.
    *
    * @throws {Deno.errors.IsADirectory} In Deno if the path is a directory.
    * @throws If the filesystem operation is unavailable or checking or removing the entry fails.
    */
   unlinkSync: (path: string) => void;
}

/**
 * Path operations required by `read`, `write`, and `globals`.
 */
export interface IShimsPath {
   /**
    * Resolve path segments into an absolute path.
    *
    * @throws {Error} If the path operation is unavailable or the current directory is needed
    * and cannot be determined.
    * @throws {TypeError} If a path segment has a type other than string.
    */
   resolve: (...pathSegments: string[]) => string;
   /**
    * Get the last part of a path.
    *
    * @throws {Error} If the path operation is unavailable.
    * @throws {TypeError} If the path or a defined suffix has a type other than string.
    */
   basename: (path: string, suffix?: string) => string;
   /**
    * Get the directory part of a path.
    *
    * @throws {Error} If the path operation is unavailable.
    * @throws {TypeError} If the path has a type other than string.
    */
   dirname: (path: string) => string;
   /**
    * Join and normalize path segments.
    *
    * @throws {Error} If the path operation is unavailable.
    * @throws {TypeError} If a path segment has a type other than string.
    */
   join: (...pathSegments: string[]) => string;
}
