# Firebase Full-Stack Skeleton
A skeleton project nicely set up as a full-stack application using Firebase.

## Local Development

### Setting Up

* Install Node https://nodejs.org/
    * This project uses version 20.
    * If you need access to multiple Node versions, use the Node Version Manager tool `nvm` instead of installing Node
      manually. You can then install and/or switch to node 20 by running `nvm use 20`.
    * This project uses the package manager `yarn`, which can be added to Node by running `npm install -g yarn`
* Run `yarn install` to install all dependencies.
* You need to start both the client dev server and backend Firebase emulator.
    * The first time you start the project, it is recommended to run `yarn run build:functions` to avoid bootstrap
      issues when the dev servers start up. let this command complete before proceeding.
    * Run `yarn run dev:client:common` to launch the Vite dev server (which will automatically open a browser to the
      webapp at [http://localhost:3000/](http://localhost:3000/)) as well as compile the common code, and start watching
      it for changes. This command will not exit unless killed
    * Run `yarn run dev:firebase` in a second shell to launch the Firebase emulator, and also start a typescript
      compiler in watch mode to pick up edits in your functions code. Again, the command will not exit until killed.
    * If you prefer, there are also scripts to run the client dev server and common compilation-with-watch separately:
        * `yarn run dev:client`
        * `yarn run dev:common`

### Project Structure

The app has three modules under `packages`:

* `client` (a Vite+React project)
* `functions` (backend Firebase functions)
* `common` (types and functions common to both other modules).

These modules are yarn workspaces. Dependencies are managed for them individually, using the `yarn workspace` command.

You cannot import code directly from one module into another using relative file paths (e.g.
`import Something from '../../common/src/file.ts'` ❌), but the common module's top-level exports from
`packages/common/src/index.ts` is available as the package `skeleton-common` in both the client and functions
modules (e.g. `import Something from 'skeleton-common'` ✔️)

