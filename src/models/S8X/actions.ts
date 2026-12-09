import type { CompanionActionDefinition, CompanionActionDefinitions } from '@companion-module/base'
import type ModuleInstance from '../../main.js'
import {
	AUDIO_AFV_OPTIONS,
	AUDIO_ENABLE_OPTIONS,
	AUDIO_VOLUME_OPTIONS,
	iopt,
	ON_AIR_STATUS_OPTIONS,
	ON_AIR_NAME_OPTIONS,
	SOURCE_OPTIONS,
	AUX_OPTIONS,
	STREAM_OPTIONS,
	OUTPUT_OPTIONS,
	LCD_OPTIONS,
} from './tool.js'
import type { Audio, Codec, Keyboard } from './variables.js'
import { animate, linear } from 'popmotion'
import type { FeedbacksSchema } from './feedbacks.js'
import type { S8XApi } from './api.js'
import * as ID from './constvar.js'

export type ActionsSchema = {
	[ID.Sync]: {
		options: Record<string, never>
	}
	[ID.PVW]: {
		options: {
			num: number
		}
	}
	[ID.PGM]: {
		options: {
			num: number
		}
	}
	[ID.MUTE]: {
		options: {
			enable: boolean
			toggle: boolean
		}
	}
	[ID.FTB]: {
		options: {
			enable: boolean
			toggle: boolean
		}
	}
	[ID.CUT]: {
		options: {
			enable: boolean
		}
	}
	[ID.AUTO]: {
		options: {
			enable: boolean
		}
	}
	[ID.WIPE1]: {
		options: {
			enable: boolean
		}
	}
	[ID.WIPE2]: {
		options: {
			enable: boolean
		}
	}
	[ID.WIPE3]: {
		options: {
			enable: boolean
		}
	}
	[ID.MIX]: {
		options: {
			enable: boolean
		}
	}
	[ID.DIP]: {
		options: {
			enable: boolean
		}
	}
	[ID.INV]: {
		options: {
			enable: boolean
			toggle: boolean
		}
	}
	[ID.AutoTBar]: {
		options: {
			direct: string
			press: boolean
			speed: number
		}
	}
	[ID.OnAir]: {
		options: {
			status: number
			name: keyof Keyboard
		}
	}
	[ID.AUX]: {
		options: {
			input: number
		}
	}
	[ID.AudioVOL]: {
		options: {
			value: number
			channel: string
		}
	}
	[ID.AudioAutoVOL]: {
		options: {
			channel: string
			direct: string
			press: boolean
			speed: number
		}
	}
	[ID.AudioEnable]: {
		options: {
			enable: boolean
			channel: string
			toggle: boolean
		}
	}
	[ID.AudioAFV]: {
		options: {
			enable: boolean
			channel: string
			toggle: boolean
		}
	}
	[ID.AudioALLAFV]: {
		options: Record<string, never>
	}
	[ID.StreamEnable]: {
		options: {
			enable: boolean
			channel: string
			toggle: boolean
		}
	}
	[ID.StartRecording]: {
		options: {
			enable: boolean
		}
	}
	[ID.HDMIOUT1]: {
		options: {
			view: number
		}
	}
	[ID.HDMIOUT2]: {
		options: {
			view: number
		}
	}
	[ID.HDMIMV]: {
		options: {
			view: number
		}
	}
	[ID.SDIOUT2]: {
		options: {
			view: number
		}
	}
	[ID.SDIOUT3]: {
		options: {
			view: number
		}
	}
	[ID.SDIOUT4]: {
		options: {
			view: number
		}
	}
	[ID.StreamOut]: {
		options: {
			view: number
		}
	}
	[ID.LCDOutput]: {
		options: {
			view: number
		}
	}
	[ID.UVCOut]: {
		options: {
			view: number
		}
	}
}
const wrapBool = <T extends object>(
	self: ModuleInstance,
	name: string,
	feed: keyof FeedbacksSchema,
	key: keyof T,
): CompanionActionDefinition => ({
	name,
	options: [
		{
			id: 'enable',
			type: 'checkbox',
			label: 'Enable',
			default: false,
		},
	],
	callback: async (event) => {
		const s8xapi = self.model.api as S8XApi

		await s8xapi.Keyboard({ [key]: event.options.enable })
		self.checkFeedbacks(feed)
	},
})

const wrapKeyboardBool = (self: ModuleInstance, name: string, feed: keyof FeedbacksSchema, key: keyof Keyboard) =>
	wrapBool<Keyboard>(self, name, feed, key)

const wrapTransitionBool = (
	self: ModuleInstance,
	name: string,
	feed: keyof FeedbacksSchema,
	key: keyof Keyboard['Transitions'],
) => wrapBool<Keyboard['Transitions']>(self, name, feed, key)

export function getActionsDefinitions(self: ModuleInstance): CompanionActionDefinitions {
	const s8xapi = self.model.api as S8XApi

	const actions: CompanionActionDefinitions = {
		[ID.Sync]: {
			name: 'Sync',
			options: [],
			callback: async (_event) => {
				await s8xapi.sync()
			},
		},
		[ID.PVW]: {
			name: 'Source: PVW',
			options: [
				{
					id: 'num',
					type: 'dropdown',
					label: 'Number',
					default: SOURCE_OPTIONS[0].id,
					choices: SOURCE_OPTIONS,
				},
			],
			callback: async (event) => {
				await s8xapi.Keyboard({ PVWSource: event.options.num })
				self.checkFeedbacks(ID.PVW)
			},
		},
		[ID.PGM]: {
			name: 'Source: PGM',
			options: [
				{
					id: 'num',
					type: 'dropdown',
					label: 'Number',
					default: SOURCE_OPTIONS[0].id,
					choices: SOURCE_OPTIONS,
				},
			],
			callback: async (event) => {
				await s8xapi.Keyboard({ PGMSource: event.options.num })
				self.checkFeedbacks(ID.PGM)
			},
		},
		[ID.MUTE]: {
			name: 'Audio: Mute',
			options: [
				{
					id: 'toggle',
					type: 'checkbox',
					label: 'Toggle',
					default: false,
					disableAutoExpression: true,
					description: 'Automatically switch based on the current state',
				},
				{
					id: 'enable',
					type: 'checkbox',
					label: 'Enable',
					default: false,
					isVisibleExpression: '$(options:toggle)==false',
				},
			],
			callback: async (event) => {
				let open = event.options.enable
				if (event.options.toggle) {
					open = !s8xapi.keyboard!.MUTE
				}
				await s8xapi.Keyboard({ MUTE: open })
				self.checkFeedbacks(ID.MUTE)
			},
		},
		[ID.FTB]: {
			name: 'Switch: FTB',
			options: [
				{
					id: 'toggle',
					type: 'checkbox',
					label: 'Toggle',
					default: false,
					disableAutoExpression: true,
					description: 'Automatically switch based on the current state',
				},
				{
					id: 'enable',
					type: 'checkbox',
					label: 'Enable',
					default: false,
					isVisibleExpression: '$(options:toggle)==false',
				},
			],
			callback: async (event) => {
				let open = event.options.enable
				if (event.options.toggle) {
					open = !s8xapi.keyboard!.FTB
				}
				await s8xapi.Keyboard({ FTB: open })
				self.checkFeedbacks(ID.FTB)
			},
		},
		[ID.CUT]: wrapKeyboardBool(self, 'Switch: CUT', ID.CUT, 'CUT'),
		[ID.AUTO]: wrapKeyboardBool(self, 'Switch: AUTO', ID.AUTO, 'AUTO'),
		[ID.WIPE1]: wrapTransitionBool(self, 'Transition: WIPE1', ID.WIPE1, 'WIPE1'),
		[ID.WIPE2]: wrapTransitionBool(self, 'Transition: WIPE2', ID.WIPE2, 'WIPE2'),
		[ID.WIPE3]: wrapTransitionBool(self, 'Transition: WIPE3', ID.WIPE3, 'WIPE3'),
		[ID.DIP]: wrapTransitionBool(self, 'Transition: DIP', ID.DIP, 'DIP'),
		[ID.MIX]: wrapTransitionBool(self, 'Transition: MIX', ID.MIX, 'MIX'),
		[ID.INV]: {
			name: 'Transition: INV',
			options: [
				{
					id: 'toggle',
					type: 'checkbox',
					label: 'Toggle',
					default: false,
					disableAutoExpression: true,
					description: 'Automatically switch based on the current state',
				},
				{
					id: 'enable',
					type: 'checkbox',
					label: 'Enable',
					default: false,
					isVisibleExpression: '$(options:toggle)==false',
				},
			],
			callback: async (event) => {
				let open = event.options.enable
				if (event.options.toggle) {
					open = !s8xapi.keyboard!.INV
				}
				await s8xapi.Keyboard({ INV: open })
				self.checkFeedbacks(ID.INV)
			},
		},
		[ID.AutoTBar]: {
			name: 'Switch: Hold TBar',
			options: [
				{
					id: 'press',
					type: 'checkbox',
					label: 'Press',
					default: false,
					disableAutoExpression: true, //必须
				},
				{
					id: 'direct',
					type: 'dropdown',
					label: 'Direct',
					default: 'up',
					choices: iopt(['up', 'down']),
					isVisibleExpression: '$(options:press)==true',
				},
				{
					id: 'speed',
					type: 'number',
					label: 'Speed',
					min: 1,
					max: 10,
					default: 2,
					isVisibleExpression: '$(options:press)==true',
				},
			],
			callback: async (event) => {
				if (self.tbarAni) self.tbarAni.stop()
				const kb = s8xapi.keyboard!
				if (event.options.press) {
					const to = event.options.direct == 'up' ? 0 : 255
					const d = Math.abs(kb.TBAR - to) / ((event.options.speed as number) || 1)
					self.tbarAni = animate({
						from: kb.TBAR,
						to,
						duration: 10 * d,
						ease: linear,
						onUpdate: (latest) => {
							void s8xapi.KeyboardTbar({ TBAR: Math.ceil(latest) })
						},
					})
				}
			},
		},
		[ID.OnAir]: {
			name: 'KEY: ON AIR',
			options: [
				{
					id: 'name',
					type: 'dropdown',
					label: 'Key',
					default: ON_AIR_NAME_OPTIONS[0].id,
					choices: ON_AIR_NAME_OPTIONS,
				},
				{
					id: 'status',
					type: 'dropdown',
					label: 'Status',
					default: ON_AIR_STATUS_OPTIONS[0].id,
					choices: ON_AIR_STATUS_OPTIONS,
				},
			],
			callback: async (event) => {
				const { name, status } = event.options
				await s8xapi.Keyboard({ [name as string]: status })
				self.checkFeedbacks(ID.OnAir)
			},
		},
		[ID.AUX]: {
			name: 'Switch: AUX',
			options: [
				{
					id: 'input',
					type: 'dropdown',
					label: 'Input',
					default: AUX_OPTIONS[0].id,
					choices: AUX_OPTIONS,
				},
			],
			callback: async (event) => {
				await s8xapi.Codec({ DecodeSettings: { AUXInput: event.options.input } })
				self.checkFeedbacks(ID.AUX)
			},
		},
		[ID.AudioVOL]: {
			name: 'Audio: Volume',
			options: [
				{
					id: 'channel',
					type: 'dropdown',
					label: 'Channel',
					default: AUDIO_VOLUME_OPTIONS[0].id,
					choices: AUDIO_VOLUME_OPTIONS,
				},
				{
					id: 'value',
					type: 'number',
					label: 'Value',
					default: 0,
					min: -60,
					max: 12,
				},
			],
			callback: async (event) => {
				if (typeof event.options.channel != 'string') return
				const [channel, key] = event.options.channel.split('.')
				await s8xapi.Audio({ [channel]: { [key]: event.options.value } })
			},
		},
		[ID.AudioAutoVOL]: {
			name: 'Audio: Hold Volume',
			options: [
				{
					id: 'channel',
					type: 'dropdown',
					label: 'Channel',
					default: AUDIO_VOLUME_OPTIONS[0].id,
					choices: AUDIO_VOLUME_OPTIONS,
				},
				{
					id: 'press',
					type: 'checkbox',
					label: 'Press',
					default: false,
					disableAutoExpression: true, //必须
				},
				{
					id: 'direct',
					type: 'dropdown',
					label: 'Direct',
					default: 'up',
					choices: iopt(['up', 'down']),
					isVisibleExpression: '$(options:press)==true',
				},
				{
					id: 'speed',
					type: 'number',
					label: 'Speed',
					min: 1,
					max: 10,
					default: 2,
					isVisibleExpression: '$(options:press)==true',
				},
			],
			callback: async (event) => {
				if (self.volAni) self.volAni.stop()
				const [channel, key] = (event.options.channel as string).split('.') as [keyof Audio, string]
				const vol = s8xapi.audio?.[channel]?.[key as keyof Audio[typeof channel]]
				if (vol == undefined) {
					self.log('error', 'Volume is undefined')
					return
				}
				if (event.options.press) {
					const to = event.options.direct == 'up' ? 12 : -60
					const d = Math.abs(vol - to) / ((event.options.speed as number) || 1)
					self.volAni = animate({
						from: vol,
						to,
						duration: 100 * d,
						ease: linear,
						onUpdate: (latest) => {
							void s8xapi.Audio({ [channel]: { [key]: Math.ceil(latest) } })
						},
					})
				}
			},
		},
		[ID.AudioEnable]: {
			name: 'Audio: Enable',
			options: [
				{
					id: 'channel',
					type: 'dropdown',
					label: 'Channel',
					default: AUDIO_ENABLE_OPTIONS[0].id,
					choices: AUDIO_ENABLE_OPTIONS,
				},
				{
					id: 'toggle',
					type: 'checkbox',
					label: 'Toggle',
					default: false,
					disableAutoExpression: true,
					description: 'Automatically switch based on the current state',
				},
				{
					id: 'enable',
					type: 'checkbox',
					label: 'Enable',
					default: false,
					isVisibleExpression: '$(options:toggle)==false',
				},
			],
			callback: async (event) => {
				const [channel, key] = (event.options.channel as string).split('.') as [keyof Audio, string]
				const audio = s8xapi.audio
				let open = event.options.enable
				if (event.options.toggle) {
					open = !audio?.[channel]?.[key as keyof Audio[typeof channel]]
				}
				await s8xapi.Audio({ [channel]: { [key]: open } })
				await s8xapi.loadKeyboard()
				self.checkFeedbacks(ID.AudioEnable, ID.MUTE)
			},
		},
		[ID.AudioAFV]: {
			name: 'Audio: AFV',
			options: [
				{
					id: 'channel',
					type: 'dropdown',
					label: 'Channel',
					default: AUDIO_AFV_OPTIONS[0].id,
					choices: AUDIO_AFV_OPTIONS,
				},
				{
					id: 'toggle',
					type: 'checkbox',
					label: 'Toggle',
					default: false,
					disableAutoExpression: true,
					description: 'Automatically switch based on the current state',
				},
				{
					id: 'enable',
					type: 'checkbox',
					label: 'Enable',
					default: false,
					isVisibleExpression: '$(options:toggle)==false',
				},
			],
			callback: async (event) => {
				const [channel, key] = (event.options.channel as string).split('.') as [keyof Audio, string]
				const audio = s8xapi.audio
				let open = event.options.enable
				if (event.options.toggle) {
					open = !audio?.[channel]?.[key as keyof Audio[typeof channel]]
				}
				await s8xapi.Audio({ [channel]: { [key]: open } })
				self.checkFeedbacks(ID.AudioAFV)
			},
		},
		[ID.AudioALLAFV]: {
			name: 'Audio: All AFV',
			options: [],
			callback: async (_event) => {
				await s8xapi.Audio({ AudioSetting: { ALLAFV: true } })
				self.checkFeedbacks(ID.AudioAFV)
			},
		},
		[ID.StreamEnable]: {
			name: 'Stream: Enable',
			options: [
				{
					id: 'channel',
					type: 'dropdown',
					label: 'Channel',
					default: STREAM_OPTIONS[0].id,
					choices: STREAM_OPTIONS,
				},
				{
					id: 'toggle',
					type: 'checkbox',
					label: 'Toggle',
					default: false,
					disableAutoExpression: true,
					description: 'Automatically switch based on the current state',
				},
				{
					id: 'enable',
					type: 'checkbox',
					label: 'Enable',
					default: false,
					isVisibleExpression: '$(options:toggle)==false',
				},
			],
			callback: async (event) => {
				const [channel, key] = (event.options.channel as string).split('.') as [keyof Codec, string]
				const codec = s8xapi.codec
				let open = event.options.enable
				if (event.options.toggle) {
					open = !codec?.[channel]?.[key as keyof Codec[typeof channel]]
				}
				await s8xapi.Codec({ [channel]: { [key]: open } })
				self.checkFeedbacks(ID.StreamEnable)
			},
		},
		[ID.StartRecording]: {
			name: 'Record: Enable',
			options: [
				{
					id: 'enable',
					type: 'checkbox',
					label: 'Enable',
					default: false,
				},
			],
			callback: async (event) => {
				await s8xapi.Codec({ RecordSettings: { StartRecording: event.options.enable } })
				self.checkFeedbacks(ID.StartRecording)
			},
		},
		[ID.HDMIOUT1]: {
			name: 'Output: HDMI1',
			options: [
				{
					id: 'view',
					type: 'dropdown',
					label: 'View',
					default: OUTPUT_OPTIONS[0].id,
					choices: OUTPUT_OPTIONS,
				},
			],
			callback: async (event) => {
				await s8xapi.Output({ Interfaces: { HDMIOUT1: event.options.view } })
				self.checkFeedbacks(ID.HDMIOUT1)
			},
		},
		[ID.StreamOut]: {
			name: 'Output: Stream',
			options: [
				{
					id: 'view',
					type: 'dropdown',
					label: 'View',
					default: OUTPUT_OPTIONS[0].id,
					choices: OUTPUT_OPTIONS,
				},
			],
			callback: async (event) => {
				await s8xapi.Output({ Interfaces: { StreamOut: event.options.view } })
				self.checkFeedbacks(ID.StreamOut)
			},
		},
		[ID.UVCOut]: {
			name: 'Output: UVC',
			options: [
				{
					id: 'view',
					type: 'dropdown',
					label: 'View',
					default: OUTPUT_OPTIONS[0].id,
					choices: OUTPUT_OPTIONS,
				},
			],
			callback: async (event) => {
				await s8xapi.Output({ Interfaces: { UVCOut: event.options.view } })
				self.checkFeedbacks(ID.UVCOut)
			},
		},
	}
	if (s8xapi.system) {
		if (s8xapi.system?.SystemSettings.NewBoard && s8xapi.system?.SystemSettings.NoDisplay) {
			actions[ID.HDMIOUT2] = {
				name: 'Output: HDMI2',
				options: [
					{
						id: 'view',
						type: 'dropdown',
						label: 'View',
						default: OUTPUT_OPTIONS[0].id,
						choices: OUTPUT_OPTIONS,
					},
				],
				callback: async (event) => {
					await s8xapi.Output({ Interfaces: { HDMIMV: event.options.view } })
					self.checkFeedbacks(ID.HDMIOUT2)
				},
			}
			actions[ID.SDIOUT3] = {
				name: 'Output: SDI3',
				options: [
					{
						id: 'view',
						type: 'dropdown',
						label: 'View',
						default: OUTPUT_OPTIONS[0].id,
						choices: OUTPUT_OPTIONS,
					},
				],
				callback: async (event) => {
					await s8xapi.Output({ Interfaces: { IFSDIOUT2: event.options.view } })
					self.checkFeedbacks(ID.SDIOUT3)
				},
			}
			actions[ID.SDIOUT4] = {
				name: 'Output: SDI4',
				options: [
					{
						id: 'view',
						type: 'dropdown',
						label: 'View',
						default: OUTPUT_OPTIONS[0].id,
						choices: OUTPUT_OPTIONS,
					},
				],
				callback: async (event) => {
					await s8xapi.Output({ Interfaces: { IFSDIOUT3: event.options.view } })
					self.checkFeedbacks(ID.SDIOUT4)
				},
			}
		} else {
			actions[ID.SDIOUT2] = {
				name: 'Output: SDI2',
				options: [
					{
						id: 'view',
						type: 'dropdown',
						label: 'View',
						default: OUTPUT_OPTIONS[0].id,
						choices: OUTPUT_OPTIONS,
					},
				],
				callback: async (event) => {
					await s8xapi.Output({ Interfaces: { IFSDIOUT2: event.options.view } })
					self.checkFeedbacks(ID.SDIOUT2)
				},
			}
			actions[ID.SDIOUT3] = {
				name: 'Output: SDI3',
				options: [
					{
						id: 'view',
						type: 'dropdown',
						label: 'View',
						default: OUTPUT_OPTIONS[0].id,
						choices: OUTPUT_OPTIONS,
					},
				],
				callback: async (event) => {
					await s8xapi.Output({ Interfaces: { IFSDIOUT3: event.options.view } })
					self.checkFeedbacks(ID.SDIOUT3)
				},
			}
			if (!s8xapi.system?.SystemSettings.NewBoard) {
				actions[ID.HDMIMV] = {
					name: 'Output: HDMIMV',
					options: [
						{
							id: 'view',
							type: 'dropdown',
							label: 'View',
							default: OUTPUT_OPTIONS[0].id,
							choices: OUTPUT_OPTIONS,
						},
					],
					callback: async (event) => {
						await s8xapi.Output({ Interfaces: { HDMIMV: event.options.view } })
						self.checkFeedbacks(ID.HDMIMV)
					},
				}
			}
			actions[ID.LCDOutput] = {
				name: 'Output: LCD',
				options: [
					{
						id: 'view',
						type: 'dropdown',
						label: 'View',
						default: LCD_OPTIONS[0].id,
						choices: LCD_OPTIONS,
					},
				],
				callback: async (event) => {
					await s8xapi.Output({ Interfaces: { LCDOutput: event.options.view } })
					self.checkFeedbacks(ID.LCDOutput)
				},
			}
		}
	}

	return actions
}
