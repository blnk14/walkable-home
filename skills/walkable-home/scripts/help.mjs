// Any script called with --help prints the lines at its top and stops. Imported first by all of them.
import {readFileSync} from 'node:fs'; import {isMainThread} from 'node:worker_threads';
if (isMainThread&&/^(--help|-h|help)$/.test(process.argv[2]||'')) { const l=readFileSync(process.argv[1],'utf8').split(/\r?\n/), n=l.findIndex(x=>!x.startsWith('//')); console.log(l.slice(0,n).map(x=>x.slice(3)).join('\n')); process.exit(0); }
process.stdout.on('error',()=>{}); // somebody only wanted the first lines (| head)
