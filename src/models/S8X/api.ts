import { InstanceStatus } from '@companion-module/base'
import type ModuleInstance from '../../main.js'
import type { Audio, Codec, Keyboard, Output, Resp, System, Token } from './variables.js'
import { type BaseDeviceApi } from '../types.js'

function isError(err: unknown): err is Error {
	return err instanceof Error
}
export class S8XApi implements BaseDeviceApi {
	private instance: ModuleInstance
	token: string = ''
	keyboard?: Keyboard
	audio?: Audio
	codec?: Codec
	output?: Output
	// Until System is available, register outputs for both board variants.
	NewBoard?: boolean
	NoDisplay: boolean = false
	S8E: boolean = false

	private session = new AbortController()
	private abortController?: AbortController
	private sseRetryTimer?: NodeJS.Timeout

	constructor(self: ModuleInstance) {
		this.instance = self
	}

	url(): string {
		return `http://${this.instance.config.host}:${this.instance.config.port}`
	}

	async get(module: string): Promise<Response> {
		const res = await fetch(this.url() + `/board/${module}`, {
			signal: this.session.signal,
			headers: {
				Authorization: `Bearer ${this.token}`,
				'Content-Type': 'application/json',
			},
			method: 'GET',
		})
		if (res.status == 401) {
			this.instance.updateStatus(InstanceStatus.AuthenticationFailure)
			throw new Error('Authentication failed (401)')
		}
		return res
	}

	async post(module: string, data: object): Promise<Response> {
		const res = await fetch(this.url() + `/board/${module}`, {
			signal: this.session.signal,
			headers: {
				Authorization: `Bearer ${this.token}`,
				'Content-Type': 'application/json',
			},
			method: 'POST',
			body: JSON.stringify(data),
		})
		if (res.status == 401) {
			//
			this.instance.updateStatus(InstanceStatus.AuthenticationFailure)
			throw new Error('Authentication failed (401)')
		}
		return res
	}

	async connect(): Promise<void> {
		this.stopSSE()
		this.session.abort()
		const session = new AbortController()
		this.session = session
		try {
			this.instance.updateStatus(InstanceStatus.Connecting, '⏳')
			await this.login()
			await this.sync(true)
			session.signal.throwIfAborted()
			void this.connectSSE()
		} catch (e: unknown) {
			if (session.signal.aborted) throw e
			session.abort()
			const errorMessage = isError(e) ? e.message : String(e)
			this.instance.updateStatus(InstanceStatus.ConnectionFailure, '❌' + errorMessage)
			await this.logout()
			throw e
		}
	}

	private stopSSE(): void {
		clearTimeout(this.sseRetryTimer)
		this.sseRetryTimer = undefined
		this.abortController?.abort()
		this.abortController = undefined
	}

	async disconnect(): Promise<void> {
		this.stopSSE()
		this.session.abort()
		await this.logout()
	}

	async login(): Promise<void> {
		const res = await fetch(this.url() + `/user/login`, {
			signal: this.session.signal,
			headers: {
				'Content-Type': 'application/json',
			},
			method: 'POST',
			body: JSON.stringify({
				username: this.instance.config.username,
				password: this.instance.secrets.password,
			}),
		})
		const data = (await res.json()) as Resp
		if (data.code != 200) {
			throw new Error(data.message || 'Login failed')
		}
		this.session.signal.throwIfAborted()
		const token = data.data as Token
		this.token = token.token
	}

	async logout(): Promise<void> {
		if (!this.token) return
		try {
			const res = await fetch(this.url() + `/user/logout`, {
				signal: AbortSignal.timeout(5000),
				headers: {
					Authorization: `Bearer ${this.token}`,
					'Content-Type': 'application/json',
				},
				method: 'GET',
			})
			const data = (await res.json()) as Resp
			if (data.code != 200) {
				this.instance.log('warn', `Logout failed: ${data.message}`)
			}
		} catch (e: unknown) {
			this.instance.log('warn', `Logout error: ${isError(e) ? e.message : String(e)}`)
		} finally {
			this.token = ''
		}
	}

	async sync(initial = false): Promise<void> {
		try {
			await Promise.all([this.loadSystem(), this.loadKeyboard(), this.loadCodec(), this.loadAudio(), this.loadOutput()])
			this.instance.checkAllFeedbacks()
		} catch (e: unknown) {
			if (initial) throw e
			if (this.session.signal.aborted) return
			this.instance.log('error', `Sync failed: ${isError(e) ? e.message : String(e)}`)
		}
	}

	async loadKeyboard(): Promise<Response> {
		const res = await this.get('Keyboard')
		this.keyboard = (await res.json()) as Keyboard
		this.instance.setVariableValues({
			TBAR: this.keyboard.TBAR,
		})
		return res
	}

	async Keyboard(data: object): Promise<void> {
		await this.post('Keyboard', data)
		await this.loadKeyboard()
	}

	async KeyboardTbar(data: object): Promise<void> {
		await this.post('KeyboardTbar', data)
		await this.loadKeyboard()
	}

	async loadCodec(): Promise<Response> {
		const res = await this.get('Codec')
		this.codec = (await res.json()) as Codec
		return res
	}

	async Codec(data: object): Promise<void> {
		await this.post('Codec', data)
		await this.loadCodec()
	}

	async loadAudio(): Promise<Response> {
		const res = await this.get('Audio')
		this.audio = (await res.json()) as Audio
		this.instance.setVariableValues({
			AuView1_Volume: this.audio.AuView1.Volume,
			AuView2_Volume: this.audio.AuView2.Volume,
			AuView3_Volume: this.audio.AuView3.Volume,
			AuView4_Volume: this.audio.AuView4.Volume,
			AuView5_Volume: this.audio.AuView5.Volume,
			AuView6_Volume: this.audio.AuView6.Volume,
			AuView7_Volume: this.audio.AuView7.Volume,
			AuView8_Volume: this.audio.AuView8.Volume,
			Earphone_Volume: this.audio.Earphone.Volume,
			LINEIN_Volume: this.audio.LINEIN.Volume,
			MICorXLR_MIC1Volume: this.audio.MICorXLR.MIC1Volume,
			MICorXLR_MIC2Volume: this.audio.MICorXLR.MIC2Volume,
			MICorXLR_XLRVolume: this.audio.MICorXLR.XLRVolume,
			PGMOUT_Volume: this.audio.PGMOUT.Volume,
		})
		return res
	}

	async Audio(data: object): Promise<void> {
		await this.post('Audio', data)
		await this.loadAudio()
	}

	async loadOutput(): Promise<Response> {
		const res = await this.get('Output')
		this.output = (await res.json()) as Output
		return res
	}

	async Output(data: object): Promise<void> {
		await this.post('Output', data)
		await this.loadOutput()
	}

	async loadSystem(): Promise<Response> {
		const res = await this.get('System')
		const system = (await res.json()) as System
		this.session.signal.throwIfAborted()
		const { NewBoard, NoDisplay, S8E } = system.SystemSettings
		const changed = this.NewBoard !== NewBoard || this.NoDisplay !== NoDisplay || this.S8E !== S8E
		this.NewBoard = NewBoard
		this.NoDisplay = NoDisplay
		this.S8E = S8E
		if (changed) this.instance.updateDefinitions()
		return res
	}

	async connectSSE(): Promise<void> {
		this.instance.log('info', 'Connecting SSE...')

		const controller = new AbortController()
		this.abortController = controller
		try {
			const response = await fetch(this.url() + `/watch/${this.token}/notify`, {
				headers: {
					Accept: 'text/event-stream',
				},
				signal: controller.signal,
			})

			controller.signal.throwIfAborted()
			if (!response.ok) {
				throw new Error(`HTTP ${response.status}`)
			}

			const reader = response.body?.getReader()

			if (!reader) {
				throw new Error('No response body')
			}

			const decoder = new TextDecoder()

			this.instance.updateStatus(InstanceStatus.Ok, '✅')

			while (true) {
				const { done, value } = await reader.read()

				if (done) {
					throw new Error('SSE disconnected')
				}

				const text = decoder.decode(value, {
					stream: true,
				})
				if (text.includes('event: dataChange') || text.includes('event: autodone')) {
					await this.sync()
				}
			}
		} catch (err: unknown) {
			if (controller.signal.aborted) {
				this.instance.log('debug', 'SSE aborted')
				return
			}

			this.abortController = undefined
			controller.abort()
			const errorMessage = isError(err) ? err.message : String(err)
			this.instance.log('error', `SSE Error: ${errorMessage}`)
			this.instance.updateStatus(InstanceStatus.ConnectionFailure, '❌ SSE Lost')

			this.instance.log('warn', 'Reconnecting SSE in 5 seconds...')
			this.sseRetryTimer = setTimeout(() => {
				this.sseRetryTimer = undefined
				void this.connectSSE()
			}, 5000)
		}
	}
}
