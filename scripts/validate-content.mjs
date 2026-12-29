import { readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(process.argv[2] ?? '.');
const errors = [];

const schemas = {
  'profile.json': {
    name: 'string', title: 'text', introduction: 'text', photo: 'image',
    seo: { title: 'string', description: 'string' },
    navigation: { home: 'string', about: 'string', projects: 'string', contact: 'string' },
    home: { greeting: 'string', namePrefix: 'text', projectsAction: 'string', aboutAction: 'string', contactAction: 'string', navigationLabel: 'string' },
    accessibility: { mainNavigation: 'string', sections: 'string', portrait: 'string' },
  },
  'about.json': {
    title: 'string', identity: { title: 'string', name: 'string', description: 'string' },
    tools: { title: 'string', groups: [{ label: 'string', items: ['string'] }] },
    education: [{ qualification: 'string', institution: 'text', year: 'text' }],
    experience: { title: 'string', entries: [{ group: 'string', role: 'string', organization: 'text', location: 'text', period: 'text', description: 'text' }] },
  },
  'projects.json': {
    title: 'string', featuredLabel: 'text', stackLabel: 'string', liveLabel: 'string', repoLabel: 'string',
    allTitle: 'string', allAction: 'string', backAction: 'string',
    accessibility: { previous: 'string', next: 'string', carousel: 'string', choose: 'string', show: 'string', showing: 'string' },
    gallery: { open: 'string', title: 'string', close: 'string', previous: 'string', next: 'string', images: 'string', of: 'string' },
    items: [{ name: 'string', featured: 'boolean', order: 'order', description: 'text', highlights: ['string'], stack: ['string'], images: [{ file: 'projectImage', alt: 'string' }], liveUrl: 'url', repoUrl: 'url' }],
  },
  'contacts.json': {
    title: 'string', introduction: 'text', linksTitle: 'text',
    methods: [{ name: 'string', href: 'contactUrl', icon: 'logo', color: 'color', external: 'boolean' }],
    form: {
      reachabilityLabel: 'string', reachabilityPlaceholder: 'text', messageLabel: 'string', spamLabel: 'string',
      loading: 'string', unconfigured: 'text', send: 'string', sendingButton: 'string', invalidReachability: 'string',
      completeSpam: 'string', spamUnconfigured: 'string', spamError: 'string', sending: 'string', sent: 'string', error: 'string',
      rateLimited: 'string',
    },
  },
};

function validate(value, schema, field) {
  const fail = (message) => errors.push(`${field}: ${message}`);
  if (Array.isArray(schema)) {
    if (!Array.isArray(value)) return fail('expected an array');
    value.forEach((item, index) => validate(item, schema[0], `${field}[${index}]`));
    return;
  }
  if (typeof schema === 'object') {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return fail('expected an object');
    for (const key of Object.keys(value)) if (!(key in schema)) errors.push(`${field}.${key}: unknown field`);
    for (const [key, rule] of Object.entries(schema)) validate(value[key], rule, `${field}.${key}`);
    return;
  }
  if (schema === 'boolean') {
    if (typeof value !== 'boolean') fail('expected true or false');
    return;
  }
  if (schema === 'order') {
    if (!Number.isSafeInteger(value) || value < 0) fail('expected a nonnegative integer');
    return;
  }
  if (schema === 'strings') {
    if (value !== undefined) validate(value, ['string'], field);
    return;
  }
  if (value === undefined && schema !== 'string' && schema !== 'color' && schema !== 'contactUrl' && schema !== 'projectImage') return;
  if (typeof value !== 'string') return fail('expected text');
  if (value !== value.trim()) return fail('remove leading or trailing spaces');
  if (schema === 'string' && !value) return fail('must not be empty');
  if (schema === 'projectImage' && !value) return fail('must not be empty');
  if (schema === 'color' && !/^#[0-9a-f]{6}$/i.test(value)) return fail('expected a six digit hex color');
  if ((schema === 'image' || schema === 'projectImage' || schema === 'logo') && value) {
    if (!/^[a-zA-Z0-9][a-zA-Z0-9._-]*\.(svg|png|jpe?g|webp|avif|gif)$/i.test(value)) return fail('expected an image filename');
    const directory = schema === 'projectImage' ? 'project-images' : schema === 'logo' ? 'logos' : 'images';
    try {
      if (!statSync(join(root, 'public', directory, value)).isFile()) fail('image is not a file');
    } catch {
      fail(`image not found in public/${directory}: ${value}`);
    }
  }
  if ((schema === 'url' || schema === 'contactUrl') && value) {
    try {
      const url = new URL(value);
      const allowed = schema === 'contactUrl' ? ['https:', 'http:', 'mailto:', 'tel:'] : ['https:', 'http:'];
      if (!allowed.includes(url.protocol) || !url.pathname && !url.hostname) fail('unsupported or empty URL');
    } catch {
      fail('expected a valid URL');
    }
  }
}

for (const [file, schema] of Object.entries(schemas)) {
  try {
    const data = JSON.parse(readFileSync(join(root, 'src', 'data', file), 'utf8'));
    validate(data, schema, file);
    const entries = file === 'projects.json' ? data.items : file === 'contacts.json' ? data.methods : null;
    const key = file === 'projects.json' ? 'items' : 'methods';
    const names = new Set();
    const orders = new Set();
    if (Array.isArray(entries)) entries.forEach((entry, index) => {
      if (!entry || typeof entry !== 'object') return;
      if (names.has(entry.name)) errors.push(`${file}.${key}[${index}].name: duplicate name`);
      names.add(entry.name);
      if (key === 'items') {
        for (const field of ['description']) {
          if (typeof entry[field] !== 'string') errors.push(`${file}.${key}[${index}].${field}: expected text (use an empty string if unavailable)`);
        }
        if (Array.isArray(entry.images)) {
          const files = new Set();
          entry.images.forEach((image, imageIndex) => {
            if (!image || typeof image !== 'object') return;
            if (files.has(image.file)) errors.push(`${file}.${key}[${index}].images[${imageIndex}].file: duplicate filename`);
            files.add(image.file);
          });
        }
        if (Array.isArray(entry.highlights) && entry.highlights.length > 3) errors.push(`${file}.${key}[${index}].highlights: use at most 3 highlights`);
        if (orders.has(entry.order)) errors.push(`${file}.${key}[${index}].order: duplicate order`);
        orders.add(entry.order);
      }
    });
  } catch (error) {
    errors.push(`${file}: ${error.message}`);
  }
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else {
  console.log('Portfolio content is valid.');
}
