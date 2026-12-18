export const group: "X25519MLKEM768";
export function domain(input: string): string;
export function publicAddress(ip: string): boolean;
export function handshake(ip: string, servername: string, hybrid: boolean, ca?: Buffer, port?: number): Promise<boolean>;
