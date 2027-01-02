
let runtime = createRuntime()
// @rpc_server
function rpcServe(method, input, output, arg) {
  if (!rpcShape(input, arg)) throw new TypeError("Invalid RPC argument")
  if (runtime.retired) runtime = createRuntime()
  const result = runtime.rpc(method, arg)
  if (!rpcShape(output === "capability" ? "str" : output, result))
    throw new TypeError("Invalid RPC result")
  return output === "capability" ? new BloodTarget(method, result) : result
}

class BloodTarget extends RpcTarget {
  #method
  #saved
  constructor(method, saved) {
    super()
    this.#method = method
    this.#saved = saved
  }
  call(arg) {
    if (this.#saved === undefined || !rpcShape("str", arg))
      throw new TypeError("Invalid RPC target call")
    if (runtime.retired) runtime = createRuntime()
    const result = runtime.rpc(this.#method + ".call", [this.#saved, arg])
    if (!rpcShape("str", result)) throw new TypeError("Invalid RPC result")
    return result
  }
  [Symbol.dispose]() {
    this.#saved = undefined
  }
}

export class BloodRpc extends WorkerEntrypoint {
  /* RPC_SERVER */
}
// @end
// @durable
// Only owned bytes live across requests. Eviction releases them with the
// host instance; there is no isolate-wide object registry or finalizer.
class BloodObject extends DurableObject {
  #instance
  constructor(ctx, env) {
    super(ctx, env)
    this.#instance = { id: encoder.encode(ctx.id.toString()), state: new Uint8Array() }
  }
  fetch(request) {
    if (runtime.retired) runtime = createRuntime()
    return runtime.object(request, this.env, this.ctx, this.#instance)
  }
  // @end
  // @hibernation
  #socket(ws, kind, message, code, reason, clean) {
    if (runtime.retired) runtime = createRuntime()
    runtime.socketEvent(ws, null, this.#instance.id, kind, message, code, reason, clean)
  }
  webSocketMessage(ws, message) {
    this.#socket(ws, "message", message)
  }
  webSocketClose(ws, code, reason, clean) {
    this.#socket(ws, "close", undefined, code, reason, clean)
  }
  webSocketError(ws) {
    this.#socket(ws, "error")
  }
  // @end
  // @alarm
  alarm() {
    if (runtime.retired) runtime = createRuntime()
    return runtime.alarm(this.env, this.ctx, this.#instance)
  }
  // @end
  // @durable
}
/* OBJECT_EXPORT */
// @end
// @workflow_class
class BloodWorkflow extends WorkflowEntrypoint {
  async run(event, step) {
    if (runtime.retired) runtime = createRuntime()
    return runtime.workflowRun(this.env, this.ctx, event, step)
  }
}
/* WORKFLOW_CLASS */
// @end
export default {
  /* EVENTS */
  // @tail_stream
  async tailStream(onset, env, ctx) {
    if (onset.event.type !== "onset") throw new TypeError("Expected Tail onset")
    const id = onset.invocationId
    if (runtime.retired) runtime = createRuntime()
    const owner = runtime
    await owner.deliver("tail_stream", onset, env, ctx)
    // Keep only the stream identity and execution context. Every callback
    // gets a fresh scope and is awaited by the runtime.
    let closed = false
    return async (frame) => {
      if (closed || frame.invocationId !== id || frame.event.type === "onset") {
        throw new TypeError("Invalid Tail stream")
      }
      if (frame.event.type === "outcome") closed = true
      try {
        await owner.deliver("tail_stream", frame, env, ctx)
      } catch (error) {
        closed = true
        throw error
      }
    }
  },
  // @end
  // @http
  fetch(request, env, ctx) {
    if (runtime.retired) runtime = createRuntime()
    return runtime.fetch(request, env, ctx)
  },
  // @end
}
