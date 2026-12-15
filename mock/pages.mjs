import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { stats } from '../public/mock-api.js';

const page = await readFile('dist/index.html');
const seed = JSON.parse(await readFile('dist/initial.json', 'utf8'));
for (const route of ['todos', 'archive', 'api/todos', 'api/stats']) {
  await mkdir('dist/' + route, { recursive: true });
  // 首次直接打开静态 API 地址时也能查看原始种子。应用内的请求由 Worker 接管。
  const body =
    route === 'api/todos'
      ? JSON.stringify(seed)
      : route === 'api/stats'
        ? JSON.stringify(stats(seed))
        : page;
  await writeFile('dist/' + route + '/index.html', body);
}
await writeFile('dist/404.html', page);
await writeFile('dist/.nojekyll', '');
