# Residential Students Resource Guide

A hostel portal for BMS College of Engineering, Bangalore. Students send complaints, leave requests and laundry requests. Wardens answer them. Administrators manage hostels, people, food, events and notices.

- **Website:** React, TypeScript, Vite, Tailwind CSS
- **Server:** Java 11 or newer, standard library only

All people and requests in the project are invented.

## Run it with the Java server

You need JDK 11 or newer and Node.js 20 or newer.

```sh
npm install
npm run build
java -jar java-server/HostelServer.jar
```

Open http://localhost:5001. The server saves the data in the folder `hostel-data`. To start again with new sample data, stop the server and delete that folder.

Other devices on the same Wi-Fi can open the website if you start the server with `--lan`:

```sh
java -jar java-server/HostelServer.jar --lan
```

## Accounts

| Role | Email |
| --- | --- |
| Student | `student@bmsce.ac.in` |
| Warden | `warden@bmsce.ac.in` |
| Admin | `admin@bmsce.ac.in` |

Any password with 4 characters works. This is a demo, and the server does not check the password. Do not use it with real student data.

## Online version (Vercel)

Vercel hosts only the website. It does not run this Java server. The website sees that there is no server, loads `public/demo-data.json`, and keeps the changes of each visitor in the browser.

Import the repository at https://vercel.com/new and select **Deploy**. `vercel.json` has the settings.

## Change the Java server

```sh
sh java-server/build.sh
```

This compiles the source, makes `HostelServer.jar` and runs 49 checks.

To work on the website, run `java -jar java-server/HostelServer.jar` in one terminal and `npm run dev` in a second one, then open http://localhost:5173.

## Folders

| Folder | Contents |
| --- | --- |
| `java-server/src/bmsce/hostel/model` | People, requests, notices and the rules of each one |
| `java-server/src/bmsce/hostel/storage` | `Repository` interface and `FileRepository` |
| `java-server/src/bmsce/hostel/service` | `HostelService` and the sample data |
| `java-server/src/bmsce/hostel/web` | Web addresses and the website files |
| `java-server/src/bmsce/hostel/json` | JSON reader and writer |
| `src/pages`, `src/components` | The pages of the website |
| `src/data` | The two storages: Java server or browser |
