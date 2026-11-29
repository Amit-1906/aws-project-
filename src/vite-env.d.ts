/// <reference types="vite/client" />

declare namespace NodeJS {
  interface ProcessEnv {
    BACKEND_URL?: string;
    [key: string]: string | undefined;
  }
  interface Process {
    env: ProcessEnv;
  }
}

declare const process: NodeJS.Process | undefined;

