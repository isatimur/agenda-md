#!/usr/bin/env node
// Entry point for `npx agenda-md`. A thin wrapper: the engine lives inside the
// skill folder, so a skill installed on its own carries the same CLI.
import { main } from '../skills/agenda-md/scripts/agenda-md.mjs';

main();
