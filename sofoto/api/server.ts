/*
|--------------------------------------------------------------------------
| AdonisJs Server
|--------------------------------------------------------------------------
|
| The contents in this file is meant to bootstrap the AdonisJs application
| and start the HTTP server to accept incoming connections. You must avoid
| making this file dirty and instead make use of `lifecycle hooks` provided
| by AdonisJs service providers for custom code.
|
*/

import 'reflect-metadata'
import '@bemobile-tech/helpers'
import { Ignitor } from '@adonisjs/core/build/standalone'
import { install } from 'source-map-support'

import { entrypoint } from './instrumentation'

install({ handleUncaughtExceptions: false })

entrypoint(() => new Ignitor(__dirname).httpServer().start())
