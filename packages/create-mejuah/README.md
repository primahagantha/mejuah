# create-mejuah

Scaffold a new **Mejuah Boilerplate** project (Astro 7.5 + React 19 + Hono RPC + Drizzle + Better-Auth 2FA).

```sh
npm create mejuah@latest
# or
pnpm create mejuah
# or
npx create-mejuah my-app --target node --billing stripe --orgs true
```

## Options

| Flag        | Values                                 | Default                            |
| :---------- | :------------------------------------- | :--------------------------------- |
| `--target`  | `node`, `vercel`, `cloudflare`         | `node`                             |
| `--billing` | `none`, `stripe`, `midtrans`, `xendit` | `none`                             |
| `--orgs`    | `true`, `false`                        | `true`                             |
| `--repo`    | Git repository URL                     | `primahagantha/mejuah-boilerplate` |
| `-y, --yes` | Skip prompts                           | `false`                            |

## License

MIT © 2026 Prima Hagantha.
