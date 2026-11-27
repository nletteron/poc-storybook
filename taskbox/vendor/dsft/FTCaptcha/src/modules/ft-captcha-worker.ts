/**
 * --------------------------------------------------------------------------
 * 2023 Daniel Regeci, BAU Software s.r.o.
 * Licensed under MIT (https://github.com/altcha-org/altcha/blob/main/LICENSE.txt)
 * --------------------------------------------------------------------------
 */

import { challenge as challengeModule } from "./challenge";

let controller: AbortController | undefined = undefined;

onmessage = async (message) => {
  const { type, payload } = message.data;
  if (type === "abort") {
    controller?.abort();
    controller = undefined;
  } else if (type === "work") {
    const result = challengeModule.solve(payload, payload.start);
    controller = result.controller;
    result.promise.then((solution) => {
      self.postMessage(solution ? { ...solution, worker: true } : solution);
    });
  }
};
