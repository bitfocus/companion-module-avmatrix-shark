import { InstanceBase, InstanceStatus, type SomeCompanionConfigField } from '@companion-module/base'
import { GetConfigFields, type ModuleConfig, type Secrets } from './config.js'
import { UpgradeScripts } from './upgrades.js'
import type { DeviceModel } from './models/types.js'
import { Models } from './models/index.js'

export type ModuleSchema = {
	config: ModuleConfig
	secrets: Secrets
	actions: any
	feedbacks: any
	variables: any
}

export { UpgradeScripts }

export default class ModuleInstance extends InstanceBase<ModuleSchema> {
	config!: ModuleConfig // Setup in init()
	secrets!: Secrets // Setup in init()
	model!: DeviceModel
	private reconnectTimer?: NodeJS.Timeout
	private connectionId = 0
	tbarAni: any
	volAni: any

	constructor(internal: unknown) {
		super(internal)
	}

	async init(config: ModuleConfig, _isFirstInit: boolean, secrets: Secrets): Promise<void> {
		this.config = config
		this.secrets = secrets
		this.updateStatus(InstanceStatus.Disconnected)
		this.model = Models.S8X(this)
		this.updateDefinitions()
		void this.connect(this.connectionId)
	}

	updateDefinitions(): void {
		this.updateActions()
		this.updateFeedbacks()
		this.updatePresets()
		this.updateVariableDefinitions()
	}

	private async connect(connectionId: number): Promise<void> {
		try {
			await this.model.api.connect()
			if (connectionId === this.connectionId) this.log('debug', 'Connected')
		} catch (error) {
			if (connectionId !== this.connectionId) return
			this.log('error', `Connection failed: ${String(error)}. Retrying in 5 seconds.`)
			this.reconnectTimer = setTimeout(() => {
				this.reconnectTimer = undefined
				void this.connect(connectionId)
			}, 5000)
		}
	}

	private async disconnect(): Promise<number> {
		const connectionId = ++this.connectionId
		clearTimeout(this.reconnectTimer)
		this.reconnectTimer = undefined
		await this.model?.api.disconnect()
		return connectionId
	}

	async destroy(): Promise<void> {
		this.log('debug', 'destroy')
		await this.disconnect()
		this.updateStatus(InstanceStatus.Disconnected)
	}

	async configUpdated(config: ModuleConfig, secrets: Secrets): Promise<void> {
		const connectionId = await this.disconnect()
		// Another config update or destroy may have started while logout was pending.
		if (connectionId === this.connectionId) await this.init(config, false, secrets)
	}

	// Return config fields for web config
	getConfigFields(): SomeCompanionConfigField[] {
		return GetConfigFields()
	}

	updateActions(): void {
		this.setActionDefinitions(this.model.getActionsDefinitions(this))
	}

	updateFeedbacks(): void {
		this.setFeedbackDefinitions(this.model.getFeedbacksDefinitions(this))
	}

	updatePresets(): void {
		const [structure, presets] = this.model.getPresetsDefinitions(this)
		this.setPresetDefinitions(structure, presets)
	}

	updateVariableDefinitions(): void {
		this.setVariableDefinitions(this.model.getVariableDefinitions(this))
	}
}
