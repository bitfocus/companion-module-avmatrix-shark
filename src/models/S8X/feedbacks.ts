import type { CompanionFeedbackDefinition, CompanionFeedbackDefinitions } from '@companion-module/base'
import type ModuleInstance from '../../main.js'
import {
	AUDIO_AFV_OPTIONS,
	AUDIO_ENABLE_OPTIONS,
	AUX_OPTIONS,
	ON_AIR_NAME_OPTIONS,
	ON_AIR_STATUS_OPTIONS,
	OUTPUT_OPTIONS,
	SOURCE_OPTIONS,
	STREAM_OPTIONS,
} from './tool.js'
import type { Audio, Codec, Keyboard, Output } from './variables.js'
import type { S8XApi } from './api.js'
import * as ID from './constvar.js'

export type FeedbacksSchema = {
	[ID.PGM]: {
		type: 'boolean'
		options: {
			num: number
		}
	}
	[ID.PVW]: {
		type: 'boolean'
		options: {
			num: number
		}
	}
	[ID.MUTE]: {
		type: 'boolean'
		options: {
			enable: boolean
		}
	}
	[ID.FTB]: {
		type: 'boolean'
		options: {
			enable: boolean
		}
	}
	[ID.CUT]: {
		type: 'boolean'
		options: {
			enable: boolean
		}
	}
	[ID.AUTO]: {
		type: 'boolean'
		options: {
			enable: boolean
		}
	}
	[ID.OnAir]: {
		type: 'boolean'
		options: {
			status: number
			name: keyof Keyboard
		}
	}
	[ID.WIPE1]: {
		type: 'boolean'
		options: {
			enable: boolean
		}
	}
	[ID.WIPE2]: {
		type: 'boolean'
		options: {
			enable: boolean
		}
	}
	[ID.WIPE3]: {
		type: 'boolean'
		options: {
			enable: boolean
		}
	}
	[ID.MIX]: {
		type: 'boolean'
		options: {
			enable: boolean
		}
	}
	[ID.DIP]: {
		type: 'boolean'
		options: {
			enable: boolean
		}
	}
	[ID.INV]: {
		type: 'boolean'
		options: {
			enable: boolean
		}
	}
	[ID.AUX]: {
		type: 'boolean'
		options: {
			input: number
		}
	}
	[ID.AudioEnable]: {
		type: 'boolean'
		options: {
			enable: boolean
			channel: string
		}
	}
	[ID.AudioAFV]: {
		type: 'boolean'
		options: {
			enable: boolean
			channel: string
		}
	}
	[ID.StreamEnable]: {
		type: 'boolean'
		options: {
			enable: boolean
			channel: string
		}
	}
	[ID.StartRecording]: {
		type: 'boolean'
		options: {
			enable: boolean
		}
	}
	[ID.HDMIOUT1]: {
		type: 'boolean'
		options: {
			view: number
		}
	}
	[ID.HDMIOUT2]: {
		type: 'boolean'
		options: {
			view: number
		}
	}
	[ID.HDMIMV]: {
		type: 'boolean'
		options: {
			view: number
		}
	}
	[ID.SDIOUT2]: {
		type: 'boolean'
		options: {
			view: number
		}
	}
	[ID.SDIOUT3]: {
		type: 'boolean'
		options: {
			view: number
		}
	}
	[ID.SDIOUT4]: {
		type: 'boolean'
		options: {
			view: number
		}
	}
	[ID.StreamOut]: {
		type: 'boolean'
		options: {
			view: number
		}
	}
	[ID.LCDOutput]: {
		type: 'boolean'
		options: {
			view: number
		}
	}
	[ID.UVCOut]: {
		type: 'boolean'
		options: {
			view: number
		}
	}
}
const wrapSource = (self: ModuleInstance, name: string, key: keyof Keyboard): CompanionFeedbackDefinition => {
	return {
		name,
		type: 'boolean',
		defaultStyle: {
			bgcolor: 0x00ff00,
		},
		options: [
			{
				id: 'num',
				type: 'dropdown',
				label: 'Number',
				default: SOURCE_OPTIONS[0].id,
				choices: SOURCE_OPTIONS,
			},
		],
		callback: (feedback) => {
			const s8xapi = self.model.api as S8XApi
			return s8xapi.keyboard?.[key] == feedback.options.num
		},
	}
}

const wrapBool = (self: ModuleInstance, name: string, key: keyof Keyboard): CompanionFeedbackDefinition => {
	return {
		name,
		type: 'boolean',
		defaultStyle: { bgcolor: 0x00ff00 },
		options: [
			{
				id: 'enable',
				type: 'checkbox',
				label: 'Enable',
				default: false,
			},
		],
		callback: (feedback) => {
			const s8xapi = self.model.api as S8XApi

			return s8xapi.keyboard?.[key] == feedback.options.enable
		},
	}
}

const wrapTransitionBool = (
	self: ModuleInstance,
	name: string,
	key: keyof Keyboard['Transitions'],
): CompanionFeedbackDefinition => {
	return {
		name,
		type: 'boolean',
		defaultStyle: { bgcolor: 0x00ff00 },
		options: [
			{
				id: 'enable',
				type: 'checkbox',
				label: 'Enable',
				default: false,
			},
		],
		callback: (feedback) => {
			const s8xapi = self.model.api as S8XApi

			const tra = s8xapi.keyboard!
			return tra['Transitions']?.[key] == feedback.options.enable
		},
	}
}

const wrapOutput = (
	self: ModuleInstance,
	name: string,
	key: keyof Output['Interfaces'],
): CompanionFeedbackDefinition => {
	return {
		name,
		type: 'boolean',
		defaultStyle: {
			bgcolor: 0x00ff00,
		},
		options: [
			{
				id: 'view',
				type: 'dropdown',
				label: 'View',
				default: OUTPUT_OPTIONS[0].id,
				choices: OUTPUT_OPTIONS,
			},
		],
		callback: (feedback) => {
			const s8xapi = self.model.api as S8XApi
			const tra = s8xapi.output!
			return tra['Interfaces']?.[key] == feedback.options.view
		},
	}
}

export function getFeedbacksDefinitions(self: ModuleInstance): CompanionFeedbackDefinitions {
	const s8xapi = self.model.api as S8XApi

	const feed: CompanionFeedbackDefinitions = {
		[ID.PGM]: wrapSource(self, 'Source: PGM', 'PGMSource'),
		[ID.PVW]: wrapSource(self, 'Source: PVW', 'PVWSource'),
		[ID.MUTE]: wrapBool(self, 'Audio: Mute', 'MUTE'),
		[ID.FTB]: wrapBool(self, 'Switch: FTB', 'FTB'),
		[ID.CUT]: wrapBool(self, 'Switch: CUT', 'CUT'),
		[ID.AUTO]: wrapBool(self, 'Switch: AUTO', 'AUTO'),
		[ID.OnAir]: {
			name: 'KEY: OnAir',
			type: 'boolean',
			defaultStyle: { bgcolor: 0x00ff00 },
			options: [
				{
					id: 'status',
					type: 'dropdown',
					label: 'Status',
					default: ON_AIR_STATUS_OPTIONS[0].id,
					choices: ON_AIR_STATUS_OPTIONS,
				},
				{
					id: 'name',
					type: 'dropdown',
					label: 'Key',
					default: ON_AIR_NAME_OPTIONS[0].id,
					choices: ON_AIR_NAME_OPTIONS,
				},
			],
			callback: (feedback) => {
				const name = feedback.options.name as keyof Keyboard
				return s8xapi.keyboard?.[name] == feedback.options.status
			},
		},
		[ID.WIPE1]: wrapTransitionBool(self, 'Transition: WIPE1', 'WIPE1'),
		[ID.WIPE2]: wrapTransitionBool(self, 'Transition: WIPE2', 'WIPE2'),
		[ID.WIPE3]: wrapTransitionBool(self, 'Transition: WIPE3', 'WIPE3'),
		[ID.DIP]: wrapTransitionBool(self, 'Transition: DIP', 'DIP'),
		[ID.MIX]: wrapTransitionBool(self, 'Transition: MIX', 'MIX'),
		[ID.INV]: wrapBool(self, 'Transition: INV', 'INV'),
		[ID.AUX]: {
			name: 'Transition: AUX',
			type: 'boolean',
			defaultStyle: { bgcolor: 0x00ff00 },
			options: [
				{
					id: 'input',
					type: 'dropdown',
					label: 'Input',
					default: AUX_OPTIONS[0].id,
					choices: AUX_OPTIONS,
				},
			],
			callback: (feedback) => {
				return s8xapi.codec?.['DecodeSettings']?.['AUXInput'] == feedback.options.input
			},
		},
		[ID.AudioEnable]: {
			name: 'Audio: Enable',
			type: 'boolean',
			defaultStyle: { bgcolor: 0x00ff00 },
			options: [
				{
					id: 'channel',
					type: 'dropdown',
					label: 'Channel',
					default: AUDIO_ENABLE_OPTIONS[0].id,
					choices: AUDIO_ENABLE_OPTIONS,
				},
				{
					id: 'enable',
					type: 'checkbox',
					label: 'Enable',
					default: false,
				},
			],
			callback: (feedback) => {
				const [channel, key] = (feedback.options.channel as string).split('.') as [keyof Audio, string]
				return s8xapi.audio?.[channel]?.[key as keyof Audio[typeof channel]] == feedback.options.enable
			},
		},
		[ID.AudioAFV]: {
			name: 'Audio: AFV',
			type: 'boolean',
			defaultStyle: { bgcolor: 0x00ff00 },
			options: [
				{
					id: 'channel',
					type: 'dropdown',
					label: 'Channel',
					default: AUDIO_AFV_OPTIONS[0].id,
					choices: AUDIO_AFV_OPTIONS,
				},
				{
					id: 'enable',
					type: 'checkbox',
					label: 'Enable',
					default: false,
				},
			],
			callback: (feedback) => {
				const [channel, key] = (feedback.options.channel as string).split('.') as [keyof Audio, string]
				return s8xapi.audio?.[channel]?.[key as keyof Audio[typeof channel]] == feedback.options.enable
			},
		},
		[ID.StartRecording]: {
			name: 'Record: Enable',
			type: 'boolean',
			defaultStyle: { bgcolor: 0x00ff00 },
			options: [
				{
					id: 'enable',
					type: 'checkbox',
					label: 'Enable',
					default: false,
				},
			],
			callback: (feedback) => {
				return s8xapi.codec?.RecordSettings.StartRecording == feedback.options.enable
			},
		},
		[ID.StreamEnable]: {
			name: 'Stream: Enable',
			type: 'boolean',
			defaultStyle: { bgcolor: 0x00ff00 },
			options: [
				{
					id: 'channel',
					type: 'dropdown',
					label: 'Channel',
					default: STREAM_OPTIONS[0].id,
					choices: STREAM_OPTIONS,
				},
				{
					id: 'enable',
					type: 'checkbox',
					label: 'Enable',
					default: false,
				},
			],
			callback: (feedback) => {
				const [channel, key] = (feedback.options.channel as string).split('.') as [keyof Codec, string]
				return s8xapi.codec?.[channel]?.[key as keyof Codec[typeof channel]] == feedback.options.enable
			},
		},
		[ID.HDMIOUT1]: wrapOutput(self, 'Output: HDMI1', 'HDMIOUT1'),
		[ID.StreamOut]: wrapOutput(self, 'Output: Stream', 'StreamOut'),
		[ID.UVCOut]: wrapOutput(self, 'Output: UVC', 'UVCOut'),
	}

	if (s8xapi.system) {
		if (s8xapi.system?.SystemSettings.NewBoard && s8xapi.system?.SystemSettings.NoDisplay) {
			feed[ID.HDMIOUT2] = wrapOutput(self, 'Output: HDMI2', 'HDMIMV')
			feed[ID.SDIOUT3] = wrapOutput(self, 'Output: SDI3', 'IFSDIOUT2')
			feed[ID.SDIOUT4] = wrapOutput(self, 'Output: SDI4', 'IFSDIOUT3')
		} else {
			feed[ID.SDIOUT2] = wrapOutput(self, 'Output: SDI2', 'IFSDIOUT2')
			feed[ID.SDIOUT3] = wrapOutput(self, 'Output: SDI3', 'IFSDIOUT3')
			if (!s8xapi.system?.SystemSettings.NewBoard) {
				feed[ID.HDMIMV] = wrapOutput(self, 'Output: HDMIMV', 'HDMIMV')
			}
			feed[ID.LCDOutput] = wrapOutput(self, 'Output: LCD', 'LCDOutput')
		}
	}
	return feed
}
