# liner-notes-client

Liner Notes is my final project for web dev. You search albums, write notes about them, save them to a shelf, follow people, and curators build crates (lists of albums).

- client: Next.js + Tailwind (this repo)
- server: Express + MongoDB, in [liner-notes-server](https://github.com/hozay-dev/liner-notes-server)
- album data: iTunes Search API

## running it

start the server first, then

```
npm install
npm run dev
```

`.env.development` needs the server address

```
HTTP_SERVER=http://localhost:4000
```

## pages

| page | what it does |
|---|---|
| / | home, latest notes, crates and members, plus your own stuff when logged in |
| /search?criteria= | searches itunes |
| /details/{albumId} | album from itunes with notes and crates from our db |
| /login, /register | accounts, pick listener or curator |
| /profile, /profile/{userId} | your profile (editable) and other peoples |
| /feed | listeners, notes from people you follow |
| /crates, /crates/{crateId} | published crates |
| /studio | curators, make and edit crates |
| /admin | admins, manage users and notes |
| /privacy | privacy policy |

## demo accounts

| role | username | password |
|---|---|---|
| listener | maya_r | listener123 |
| curator | dj_tito | curator123 |
| admin | jose | admin123 |

the UML class diagram is on the wiki page called Design
