import {Packr} from "msgpackr";

import * as M from "../model";
import * as PM from "./model";

// "msgpackr" keeps buffers in module level variables between the calls: its write buffer, sized for the biggest value packed so far
// (it grows by steps of up to 4x and only gets dropped past 1 GB), and a view on the last unpacked buffer
// so a single big response would keep that memory held, that's why these buffers get swapped for small ones after a big value
const MSGPACKR_BIG_BUFFER_BYTES = 1024 * 1024;
const MSGPACKR_NIL = new Uint8Array([0xc0]);

// not pooled ("allocUnsafeSlow"), so the memory behind the returned buffer is exactly that buffer
function allocateBytes(size: number): Uint8Array {
    return typeof Buffer === "undefined" ? new Uint8Array(size) : Buffer.allocUnsafeSlow(size);
}

export function msgpackrPack(value: unknown): Uint8Array {
    // TODO cache/reuse "msgpackr.Packr" instance
    const packr = new Packr({structuredClone: true});
    const packed = packr.pack(value);
    // "packed" is a view on the write buffer, and IPC transports clone the whole memory behind a view (Electron does),
    // so without a copy every response would carry the whole write buffer, including the previously packed values
    const result = allocateBytes(packed.byteLength);
    result.set(packed);
    if (packed.buffer.byteLength > MSGPACKR_BIG_BUFFER_BYTES) {
        packr.useBuffer(allocateBytes(8192));
    }
    return result;
}

export function msgpackrUnpack(data: Uint8Array): unknown {
    // TODO cache/reuse "msgpackr.Packr" instance
    const packr = new Packr({structuredClone: true});
    const result = packr.unpack(data);
    if (data.buffer.byteLength > MSGPACKR_BIG_BUFFER_BYTES) {
        packr.unpack(MSGPACKR_NIL); // replaces the view on "data" kept by "msgpackr"
    }
    return result;
}

export function curryOwnFunctionMembers<T extends object | ((...a: PM.Any[]) => PM.Any)>(
    src: T,
    ...args: PM.Any[]
): T {
    const dest: T = typeof src === "function"
        ? src.bind(undefined)
        : Object.create(null);

    for (const key of Object.getOwnPropertyNames(src)) {
        const srcMember = (src as PM.Any)[key];

        if (typeof srcMember === "function") {
            (dest as PM.Any)[key] = srcMember.bind(src, ...args);
        }
    }

    return dest;
}

export function curryLogger<T extends {_private: true}>(logger: M.Logger): typeof logger & T {
    return curryOwnFunctionMembers(logger, `[${PM.MODULE_NAME}]`) as PM.Any; // TODO get rid of typecasting
}

export const defer: (fn: () => void) => void = (() => {
    if (typeof setImmediate === "function") {
        return (fn) => {
            setImmediate(fn);
        };
    }
    return (fn) => {
        setTimeout(fn, 0);
    };
})();
