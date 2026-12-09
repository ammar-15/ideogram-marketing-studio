// Minimal client for the Ideogram v2 image API.
// Docs: https://developer.ideogram.ai/

const BASE_URL = process.env.IDEOGRAM_BASE_URL || 'https://api.ideogram.ai';

export class IdeogramError extends Error {
  constructor(status, body, endpoint) {
    super(`Ideogram ${endpoint} failed with ${status}: ${body}`);
    this.status = status;
  }
}

export function createClient({ apiKey, model = 'ideogram-4-5', retries = 3 }) {
  if (!apiKey) {
    throw new Error(
      'IDEOGRAM_API_KEY is not set. Add it to .env for local runs, or as a repository secret for the GitHub Action.'
    );
  }

  async function call(path, body, { query = '' } = {}) {
    const isForm = body instanceof FormData;
    for (let attempt = 0; ; attempt++) {
      const res = await fetch(`${BASE_URL}${path}${query}`, {
        method: 'POST',
        headers: {
          'Api-Key': apiKey,
          ...(isForm ? {} : { 'Content-Type': 'application/json' })
        },
        body: isForm ? body : JSON.stringify(body)
      });

      if (res.ok) return res.json();

      const text = await res.text();
      const retryable = res.status === 429 || res.status >= 500;
      if (retryable && attempt < retries) {
        const wait = 2000 * 2 ** attempt;
        console.warn(`  ${res.status} from ${path}, retrying in ${wait / 1000}s`);
        await new Promise((r) => setTimeout(r, wait));
        continue;
      }
      throw new IdeogramError(res.status, text, path);
    }
  }

  function firstImage(json) {
    const item = json?.data?.[0];
    if (!item?.url) {
      throw new Error(`No image URL in response: ${JSON.stringify(json).slice(0, 400)}`);
    }
    if (item.is_image_safe === false) {
      throw new Error('Ideogram flagged the image as unsafe; adjust the prompt.');
    }
    return item;
  }

  function fileField(form, name, file) {
    form.append(name, new Blob([file.buffer], { type: file.type }), `${name}.${file.ext}`);
  }

  return {
    model,

    /** Text-to-image. Returns { url, seed, resolution }. */
    async generate({ prompt, size = 'auto', quality = 'medium', seed }) {
      const json = await call(`/v2/image/generate/${model}`, {
        prompt,
        size,
        quality,
        seed,
        magic_prompt: 'off',
        num_images: 1
      });
      return firstImage(json);
    },

    /** Price a text-to-image request without generating or billing it. */
    async quote({ prompt, size = 'auto', quality = 'medium' }) {
      return call(
        `/v2/image/generate/${model}`,
        { prompt, size, quality, magic_prompt: 'off', num_images: 1 },
        { query: '?dry_run=true' }
      );
    },

    /** Precise edit: changes only what the instruction asks for. Output matches input size. */
    async preciseEdit({ image, instruction }) {
      const form = new FormData();
      fileField(form, 'image', image);
      form.append('prompt', instruction);
      const json = await call(`/v2/image/precise-edit/${model}`, form);
      return firstImage(json);
    },

    /**
     * New scene with the same character (Ideogram 3.0 character reference).
     * Uses the documented v1 endpoint, which takes one character reference image.
     */
    async withCharacter({ prompt, reference, aspectRatio = '1x1' }) {
      const form = new FormData();
      form.append('prompt', prompt);
      form.append('aspect_ratio', aspectRatio);
      form.append('magic_prompt', 'OFF');
      form.append('rendering_speed', 'DEFAULT');
      form.append('style_type', 'AUTO');
      fileField(form, 'character_reference_images', reference);
      const json = await call('/v1/ideogram-v3/generate', form);
      return firstImage(json);
    },

    /** Re-frame an existing design to a new exact size (generate with a source image). */
    async reframe({ image, size, instruction, quality = 'medium' }) {
      const form = new FormData();
      fileField(form, 'images', image);
      form.append('prompt', instruction);
      form.append('size', size);
      form.append('quality', quality);
      form.append('magic_prompt', 'off');
      const json = await call(`/v2/image/generate/${model}`, form);
      return firstImage(json);
    }
  };
}

/** Ideogram image URLs expire, so every result is downloaded right away. */
export async function download(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Download failed (${res.status}) for ${url}`);
  const type = res.headers.get('content-type') || 'image/png';
  const ext = type.includes('webp') ? 'webp' : type.includes('jpeg') ? 'jpg' : 'png';
  return { buffer: Buffer.from(await res.arrayBuffer()), type, ext };
}
