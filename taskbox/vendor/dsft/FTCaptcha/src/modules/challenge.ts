/**
 * --------------------------------------------------------------------------
 * 2023 Daniel Regeci, BAU Software s.r.o.
 * Licensed under MIT (https://github.com/altcha-org/altcha/blob/main/LICENSE.txt)
 * --------------------------------------------------------------------------
 */

import { FTCaptchaChallenge } from "../ft-captcha-distant";

/**
 * Récupération du challenge
 * @param {string} url URL de l'API du challenge à récupérer
 * @returns {Promise} Challenge en JSON
 */
async function get(url: string) {
  const response = await fetch(url).catch((err) => {
    throw new Error(err);
  });

  // Le retour ne traite pas certains codes d'erreurs HTML dans le catch
  if (!response.ok) throw new Error(`FTCaptcha - Erreur ${response.status} lors de la récupération du challenge.`);
  return response.json();
}

// Post du challenge pour validation
async function post(url: string, solution: any) {
  const resp = await fetch(url, {
    method: "POST",
    body: JSON.stringify(solution),
    headers: {
      "Content-Type": "application/json",
    },
  });
  if (resp.status !== 200) {
    throw new Error(`FTCaptcha - Erreur ${resp.status} lors de la validation serveur du challenge.`);
  }
  return resp.json();
}

async function run(captcha: FTCaptchaChallenge) {
  let solution = null;
  if ("Worker" in window) {
    try {
      solution = await runWorker(captcha.challenge, captcha.salt, captcha.algorithm);
    } catch (err) {
      console.warn("FTCatpcha - Erreur au niveau des workers :", err);
    }
    if (solution?.number !== undefined) {
      return {
        captcha,
        solution,
      };
    }
  }
  return {
    captcha,
    solution: await solveChallenge(captcha).promise,
  };
}

async function runWorker(challenge: string, salt: string, algorithm: string): Promise<any> {
  const workers: Worker[] = [];
  const concurrency = 8;

  createBlobForWorker().then(
    async (blob) => {
      window.URL = window.URL || window.webkitURL;
      for (let i = 0; i < concurrency; i++) {
        workers.push(new Worker(URL.createObjectURL(blob)));
      }

      const step = Math.ceil(1e6 / concurrency);
      const solutions = await Promise.all(
        workers.map((worker, i) => {
          const start = i * step;
          return new Promise((resolve) => {
            worker.addEventListener("message", (message) => {
              if (message.data) {
                for (const w of workers) {
                  if (w !== worker) {
                    w.postMessage({ type: "abort" });
                  }
                }
              }
              resolve(message.data);
            });
            worker.postMessage({
              payload: {
                algorithm,
                challenge,
                max: start + step,
                salt,
                start,
              },
              type: "work",
            });
          });
        }),
      );
      for (const worker of workers) {
        worker.terminate();
      }
      return solutions.find((solution) => !!solution) || null;
    },
    (e) => {
      console.warn(`FTCaptcha - Impossible de créer les workers :`, e);
    },
  );
}

// Résolution simple
function solveChallenge(captcha: FTCaptchaChallenge, start = 0) {
  const controller = new AbortController();
  const promise = new Promise((resolve, reject) => {
    const startTime = Date.now();
    const next = (n: number) => {
      if (controller.signal.aborted || n > 1e6) {
        resolve(null);
      } else {
        hashChallenge(captcha.salt, n, captcha.algorithm)
          .then((t) => {
            if (t === captcha.challenge) {
              resolve({
                number: n,
                took: Date.now() - startTime,
              });
            } else {
              next(n + 1);
            }
          })
          .catch(reject);
      }
    };
    next(start);
  });
  return {
    promise,
    controller,
  };
}

// Utils encodage
function ab2hex(ab: ArrayBuffer) {
  return [...new Uint8Array(ab)].map((x) => x.toString(16).padStart(2, "0")).join("");
}
async function hashChallenge(salt: string, num: number, algorithm: string) {
  return ab2hex(await crypto.subtle.digest(algorithm.toUpperCase(), new TextEncoder().encode(salt + num)));
}
function createPayload(captcha: FTCaptchaChallenge, solution: any, honeyPotFilled: boolean, time: number) {
  return {
    algorithm: captcha.algorithm,
    challenge: captcha?.challenge,
    salt: captcha.salt,
    signature: captcha.signature,
    number: solution.number,
    millisecondsToFill: Math.floor(Date.now() - time),
    honeyPotFilled: honeyPotFilled,
  };
}
async function createBlobForWorker() {
  const rep = await fetch("%WEBCO_URL%/webco/v1/ft-captcha-worker.js");
  const response = await rep.text();

  let blob;
  try {
    blob = new Blob([response], { type: "application/javascript" });
  } catch (e) {
    // @ts-ignore Backwards-compatibility
    window.BlobBuilder = window.BlobBuilder || window.WebKitBlobBuilder || window.MozBlobBuilder;
    // @ts-ignore Backwards-compatibility
    blob = new BlobBuilder();
    blob.append(response);
    blob = blob.getBlob();
  }
  return blob;
}

export const challenge = {
  get: get,
  run: run,
  post: post,
  createPayload: createPayload,
  solve: solveChallenge,
};
