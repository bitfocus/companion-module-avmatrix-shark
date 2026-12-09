import type { ModuleSchema } from '../../main.js'
import type ModuleInstance from '../../main.js'
import type {
	CompanionPresetDefinitions,
	CompanionPresetGroup,
	CompanionPresetSection,
	CompanionSimplePresetDefinition,
	CompanionTextSize,
} from '@companion-module/base'
import type { Audio } from './variables.js'
import { LCD_OPTIONS, ON_AIR_NAME_OPTIONS, ON_AIR_STATUS_OPTIONS, OUTPUT_OPTIONS, title } from './tool.js'
import type { S8XApi } from './api.js'
import type { ActionsSchema } from './actions.js'
import type { FeedbacksSchema } from './feedbacks.js'
import * as ID from './constvar.js'

const SEPARATOR = '\n——\n'

function buildAudioEnable(
	name: string,
	key: keyof Audio,
	enable: string,
	volume: string,
	options: { size: CompanionTextSize } = { size: 'auto' },
): CompanionSimplePresetDefinition<ModuleSchema> {
	return {
		type: 'simple',
		name: name,
		style: {
			text: '`' + title(name) + SEPARATOR + '${$' + `(module:${key}_${volume})` + '}`',
			textExpression: true,
			size: options.size,
			color: 0xffffff,
			bgcolor: 0x000000,
			show_topbar: false,
		},
		steps: [
			{
				up: [
					{
						actionId: ID.AudioEnable,
						options: {
							channel: `${key}.${enable}`,
							enable: true,
							toggle: true,
						},
					},
				],
				down: [],
			},
		],
		feedbacks: [
			{
				feedbackId: ID.AudioEnable,
				options: {
					channel: `${key}.${enable}`,
					enable: true,
				},
				style: {
					bgcolor: 0xff0000,
				},
			},
		],
	}
}

function buildAudioVolume(
	name: string,
	eve: string,
	direct: string,
	options: { size: CompanionTextSize } = { size: 'auto' },
): CompanionSimplePresetDefinition<ModuleSchema> {
	return {
		type: 'simple',
		name: name,
		style: {
			text: name + '\n' + (direct == 'up' ? '+' : '-'),
			size: options.size,
			color: 0xffffff,
			bgcolor: 0x000000,
			show_topbar: false,
		},
		steps: [
			{
				down: [
					{
						actionId: ID.AudioAutoVOL,
						options: {
							channel: eve,
							press: true,
							speed: 2,
							direct,
						},
					},
				],
				up: [
					{
						actionId: ID.AudioAutoVOL,
						options: {
							channel: eve,
							press: false,
							speed: 2,
							direct,
						},
					},
				],
			},
		],
		feedbacks: [],
	}
}

function buildOutput(
	name: string,
	view: string,
	viewId: any,
	actionId: keyof ActionsSchema,
	feedId: keyof FeedbacksSchema,
): CompanionSimplePresetDefinition<ModuleSchema> {
	return {
		type: 'simple',
		name: name,
		style: {
			text: title(name) + SEPARATOR + view,
			size: 'auto',
			color: 0xffffff,
			bgcolor: 0x000000,
			show_topbar: false,
		},
		steps: [
			{
				up: [
					{
						actionId: actionId,
						options: {
							view: viewId,
						},
					},
				],
				down: [],
			},
		],
		feedbacks: [
			{
				feedbackId: feedId,
				options: {
					view: viewId,
				},
				style: {
					bgcolor: 0xff0000,
				},
			},
		],
	}
}
export function getPresetsDefinitions(_self: ModuleInstance): [CompanionPresetSection[], CompanionPresetDefinitions] {
	const s8xapi = _self.model.api as S8XApi
	const OutputDefinitions: CompanionPresetGroup[] = []
	const _genOutputGrp = (name: string): CompanionPresetGroup => {
		return {
			id: name,
			name: name,
			description: ' ',
			type: 'simple',
			presets: OUTPUT_OPTIONS.map((i) => name + i.label),
		}
	}

	if (s8xapi.system) {
		OutputDefinitions.push(_genOutputGrp('HDMI1'))
		if (s8xapi.system?.SystemSettings.NewBoard && s8xapi.system?.SystemSettings.NoDisplay) {
			OutputDefinitions.push(_genOutputGrp('HDMI2'))
			OutputDefinitions.push(_genOutputGrp('SDI3'))
			OutputDefinitions.push(_genOutputGrp('SDI4'))
		} else {
			OutputDefinitions.push(_genOutputGrp('SDI2'))
			OutputDefinitions.push(_genOutputGrp('SDI3'))
			if (!s8xapi.system?.SystemSettings.NewBoard) {
				OutputDefinitions.push(_genOutputGrp('HDMI MV'))
			}
			OutputDefinitions.push({
				id: 'LCD',
				name: 'LCD',
				description: ' ',
				type: 'simple',
				presets: LCD_OPTIONS.map((i) => 'LCD' + i.label),
			})
		}
		OutputDefinitions.push(_genOutputGrp('Stream'))
		OutputDefinitions.push(_genOutputGrp('UVC'))
	}

	const structure: CompanionPresetSection[] = [
		{
			id: 'Sync',
			name: 'Manual Sync',
			definitions: [
				{
					id: 'Sync1',
					name: 'Sync',
					description: ' ',
					type: 'simple',
					presets: ['Sync'],
				},
			],
		},
		{
			id: 'Source',
			name: 'Source',
			definitions: [
				{
					id: 'PGM',
					name: 'PGM',
					description: ' ',
					type: 'simple',
					presets: [1, 2, 3, 4, 5, 6, 7, 8, 'PAT1', 'PAT2'].map((v) => 'PGM' + v),
				},
				{
					id: 'PVW',
					name: 'PVW',
					description: ' ',
					type: 'simple',
					presets: [1, 2, 3, 4, 5, 6, 7, 8, 'PAT1', 'PAT2'].map((v) => 'PVW' + v),
				},
				{
					id: 'Switch',
					name: 'Switch',
					description: ' ',
					type: 'simple',
					presets: ['AUX-Player', 'AUX-UVC', 'AUX-Stream', 'AUX-NDI', 'MUTE', 'FTB', 'CUT', 'AUTO'],
				},
				{
					id: 'OnAir',
					name: 'ON AIR',
					description: ' ',
					type: 'simple',
					presets: ON_AIR_NAME_OPTIONS.flatMap((k) => ON_AIR_STATUS_OPTIONS.map((n) => `${n.label}${k.label}`)),
				},
				{
					id: 'Transitions',
					name: 'Transitions',
					description: ' ',
					type: 'simple',
					presets: ['WIPE1', 'WIPE2', 'WIPE3', 'MIX', 'DIP', 'INV'],
				},
			],
		},
		{
			id: 'Codec',
			name: 'Codec',
			definitions: [
				{
					id: 'Streams',
					name: 'Streams',
					description: ' ',
					type: 'simple',
					presets: ['Stream1', 'Stream2', 'Stream3'],
				},
				{
					id: 'Record',
					name: 'Record',
					description: ' ',
					type: 'simple',
					presets: ['Record'],
				},
			],
		},
		{
			id: 'TBar',
			name: 'TBar',
			definitions: [
				{
					id: 'group1',
					name: 'TBar',
					description: ' ',
					type: 'simple',
					presets: ['UP', 'DOWN', 'Postion', 'PostionPercent'],
				},
			],
		},
		{
			id: 'Audio',
			name: 'Audio',
			definitions: [
				{
					id: 'Enable',
					name: 'Enable & Volume',
					description: ' ',
					type: 'simple',
					presets: [
						'IN1',
						'IN2',
						'IN3',
						'IN4',
						'IN5',
						'IN6',
						'IN7',
						'IN8',
						'PGMOUT',
						'LINEIN',
						'Earphone',
						'MIC1',
						'MIC2',
						'XLR',
					],
				},
				{
					id: 'ALLAFV',
					name: 'ALLAFV',
					description: ' ',
					type: 'simple',
					presets: ['ALLAFV'],
				},
				{
					id: 'AFV',
					name: 'AFV',
					description: ' ',
					type: 'simple',
					presets: ['AFV1', 'AFV2', 'AFV3', 'AFV4', 'AFV5', 'AFV6', 'AFV7', 'AFV8'],
				},
				{
					id: 'Volume+',
					name: 'Volume+',
					description: ' ',
					type: 'simple',
					presets: [
						'VOL+1',
						'VOL+2',
						'VOL+3',
						'VOL+4',
						'VOL+5',
						'VOL+6',
						'VOL+7',
						'VOL+8',
						'VOL+PGMOUT',
						'VOL+LINEIN',
						'VOL+Earphone',
						'VOL+MIC1',
						'VOL+MIC2',
						'VOL+XLR',
					],
				},
				{
					id: 'Volume-',
					name: 'Volume-',
					description: ' ',
					type: 'simple',
					presets: [
						'VOL-1',
						'VOL-2',
						'VOL-3',
						'VOL-4',
						'VOL-5',
						'VOL-6',
						'VOL-7',
						'VOL-8',
						'VOL-PGMOUT',
						'VOL-LINEIN',
						'VOL-Earphone',
						'VOL-MIC1',
						'VOL-MIC2',
						'VOL-XLR',
					],
				},
			],
		},
		{
			id: 'Output',
			name: 'Output',
			definitions: OutputDefinitions,
		},
	]

	const presets: CompanionPresetDefinitions<ModuleSchema> = {}
	presets['Sync'] = {
		type: 'simple',
		name: 'Sync',
		style: {
			text: 'Sync',
			size: '24',
			color: 0xffffff,
			bgcolor: 0x000000,
			show_topbar: false,
		},
		steps: [
			{
				up: [
					{
						actionId: ID.Sync,
						options: {},
					},
				],
				down: [],
			},
		],
		feedbacks: [],
	}
	for (const g of [ID.PGM, ID.PVW]) {
		let i = 0
		for (const k of [1, 2, 3, 4, 5, 6, 7, 8, 'PAT1', 'PAT2']) {
			presets[g + k] = {
				type: 'simple',
				name: g + k,
				style: {
					text: title(g) + k,
					size: '24',
					color: 0xffffff,
					bgcolor: 0x000000,
					show_topbar: false,
				},
				steps: [
					{
						up: [
							{
								actionId: g,
								options: {
									num: i,
								},
							},
						],
						down: [],
					},
				],
				feedbacks: [
					{
						feedbackId: g,
						options: {
							num: i,
						},
						style: {
							bgcolor: g == ID.PVW ? 0x00ff00 : 0xff0000,
						},
					},
				],
			}
			i++
		}
	}
	presets['MUTE'] = {
		type: 'simple',
		name: 'MUTE',
		style: {
			text: 'MUTE',
			size: '24',
			color: 0xffffff,
			bgcolor: 0x000000,
			show_topbar: false,
		},
		steps: [
			{
				up: [
					{
						actionId: ID.MUTE,
						options: {
							toggle: true,
							enable: true,
						},
					},
				],
				down: [],
			},
		],
		feedbacks: [
			{
				feedbackId: ID.MUTE,
				options: {
					enable: true,
				},
				style: {
					text: 'MUTE',

					bgcolor: 0xff0000,
				},
			},
		],
	}
	presets['FTB'] = {
		type: 'simple',
		name: 'FTB',
		style: {
			text: 'FTB',
			size: 'auto',
			color: 0xffffff,
			bgcolor: 0x000000,
			// png64: img,
			// pngalignment: 'center:center',
			show_topbar: false,
		},
		steps: [
			{
				up: [
					{
						actionId: ID.FTB,
						options: {
							enable: true,
							toggle: true,
						},
					},
				],
				down: [],
			},
		],
		feedbacks: [
			{
				feedbackId: ID.FTB,
				options: {
					enable: true,
				},
				style: {
					text: 'FTB',

					bgcolor: 0xff0000,
				},
			},
		],
	}
	presets['CUT'] = {
		type: 'simple',
		name: 'CUT',
		style: {
			text: 'CUT',
			size: 'auto',
			color: 0xffffff,
			bgcolor: 0x000000,
			show_topbar: false,
		},
		steps: [
			{
				up: [
					{
						actionId: ID.CUT,
						options: {
							enable: true,
						},
					},
				],
				down: [],
			},
		],
		feedbacks: [],
	}
	presets['AUTO'] = {
		type: 'simple',
		name: 'AUTO',
		style: {
			text: 'AUTO',
			size: '24',
			color: 0xffffff,
			bgcolor: 0x000000,
			show_topbar: false,
		},
		steps: [
			{
				up: [
					{
						actionId: ID.AUTO,
						options: {
							enable: true,
						},
					},
				],
				down: [],
			},
		],
		feedbacks: [],
	}
	presets['UP'] = {
		type: 'simple',
		name: 'UP',
		style: {
			text: '⬆',
			size: 'auto',
			color: 0xffffff,
			bgcolor: 0x000000,
			show_topbar: false,
		},
		steps: [
			{
				up: [
					{
						actionId: ID.AutoTBar,
						options: {
							press: false,
							direct: 'up',
							speed: 2,
						},
					},
				],
				down: [
					{
						actionId: ID.AutoTBar,
						options: {
							press: true,
							direct: 'up',
							speed: 2,
						},
					},
				],
			},
		],
		feedbacks: [],
	}
	presets['DOWN'] = {
		type: 'simple',
		name: 'DOWN',
		style: {
			text: '⬇',
			size: 'auto',
			color: 0xffffff,
			bgcolor: 0x000000,
			show_topbar: false,
		},
		steps: [
			{
				up: [
					{
						actionId: ID.AutoTBar,
						options: {
							press: false,
							direct: 'down',
							speed: 2,
						},
					},
				],
				down: [
					{
						actionId: ID.AutoTBar,
						options: {
							press: true,
							direct: 'down',
							speed: 2,
						},
					},
				],
			},
		],
		feedbacks: [],
	}
	presets['Postion'] = {
		type: 'simple',
		name: 'Postion',
		style: {
			text: '$(module:TBAR)',
			textExpression: true,
			size: 'auto',
			color: 0xffffff,
			bgcolor: 0x000000,
			show_topbar: false,
		},
		steps: [
			{
				up: [],
				down: [],
			},
		],
		feedbacks: [],
	}
	presets['PostionPercent'] = {
		type: 'simple',
		name: 'Postion Percent',
		style: {
			text: '`${round($(module:TBAR) /255 * 100)}%`',
			textExpression: true,
			size: 'auto',
			color: 0xffffff,
			bgcolor: 0x000000,
			show_topbar: false,
		},
		steps: [
			{
				up: [],
				down: [],
			},
		],
		feedbacks: [],
	}
	presets['AUX-Player'] = {
		type: 'simple',
		name: 'AUX-Player',
		style: {
			text: `[AUX]${SEPARATOR}Player`,
			size: 'auto',
			color: 0xffffff,
			bgcolor: 0x000000,
			show_topbar: false,
		},
		steps: [
			{
				up: [
					{
						actionId: ID.AUX,
						options: {
							input: 0,
						},
					},
				],
				down: [],
			},
		],
		feedbacks: [
			{
				feedbackId: ID.AUX,
				options: {
					input: 0,
				},
				style: {
					bgcolor: 0xff0000,
				},
			},
		],
	}
	presets['AUX-UVC'] = {
		type: 'simple',
		name: 'AUX-UVC',
		style: {
			text: `[AUX]${SEPARATOR}UVC`,
			size: '18',
			color: 0xffffff,
			bgcolor: 0x000000,
			show_topbar: false,
		},
		steps: [
			{
				up: [
					{
						actionId: ID.AUX,
						options: {
							input: 1,
						},
					},
				],
				down: [],
			},
		],
		feedbacks: [
			{
				feedbackId: ID.AUX,
				options: {
					input: 1,
				},
				style: {
					bgcolor: 0xff0000,
				},
			},
		],
	}
	presets['AUX-Stream'] = {
		type: 'simple',
		name: 'AUX-Stream',
		style: {
			text: `[AUX]${SEPARATOR}Stream`,
			size: 'auto',
			color: 0xffffff,
			bgcolor: 0x000000,
			show_topbar: false,
		},
		steps: [
			{
				up: [
					{
						actionId: ID.AUX,
						options: {
							input: 2,
						},
					},
				],
				down: [],
			},
		],
		feedbacks: [
			{
				feedbackId: ID.AUX,
				options: {
					input: 2,
				},
				style: {
					bgcolor: 0xff0000,
				},
			},
		],
	}
	presets['AUX-NDI'] = {
		type: 'simple',
		name: 'AUX-NDI',
		style: {
			text: `[AUX]${SEPARATOR}NDI`,
			size: '18',
			color: 0xffffff,
			bgcolor: 0x000000,
			show_topbar: false,
		},
		steps: [
			{
				up: [
					{
						actionId: ID.AUX,
						options: {
							input: 3,
						},
					},
				],
				down: [],
			},
		],
		feedbacks: [
			{
				feedbackId: ID.AUX,
				options: {
					input: 3,
				},
				style: {
					bgcolor: 0xff0000,
				},
			},
		],
	}
	presets['WIPE1'] = {
		type: 'simple',
		name: 'WIPE1',
		style: {
			text: `[WIPE]${SEPARATOR}1`,
			size: '18',
			color: 0xffffff,
			bgcolor: 0x000000,
			show_topbar: false,
		},
		steps: [
			{
				up: [
					{
						actionId: ID.WIPE1,
						options: {
							enable: true,
						},
					},
				],
				down: [],
			},
		],
		feedbacks: [
			{
				feedbackId: ID.WIPE1,
				options: {
					enable: true,
				},
				style: {
					bgcolor: 0xff0000,
				},
			},
		],
	}
	presets['WIPE2'] = {
		type: 'simple',
		name: 'WIPE2',
		style: {
			text: `[WIPE]${SEPARATOR}2`,
			size: '18',
			color: 0xffffff,
			bgcolor: 0x000000,
			show_topbar: false,
		},
		steps: [
			{
				up: [
					{
						actionId: ID.WIPE2,
						options: {
							enable: true,
						},
					},
				],
				down: [],
			},
		],
		feedbacks: [
			{
				feedbackId: ID.WIPE2,
				options: {
					enable: true,
				},
				style: {
					bgcolor: 0xff0000,
				},
			},
		],
	}
	presets['WIPE3'] = {
		type: 'simple',
		name: 'WIPE3',
		style: {
			text: `[WIPE]${SEPARATOR}3`,
			size: '18',
			color: 0xffffff,
			bgcolor: 0x000000,
			show_topbar: false,
		},
		steps: [
			{
				up: [
					{
						actionId: ID.WIPE3,
						options: {
							enable: true,
						},
					},
				],
				down: [],
			},
		],
		feedbacks: [
			{
				feedbackId: ID.WIPE3,
				options: {
					enable: true,
				},
				style: {
					bgcolor: 0xff0000,
				},
			},
		],
	}

	presets['DIP'] = {
		type: 'simple',
		name: 'DIP',
		style: {
			text: 'DIP',
			size: 'auto',
			color: 0xffffff,
			bgcolor: 0x000000,
			show_topbar: false,
		},
		steps: [
			{
				up: [
					{
						actionId: ID.DIP,
						options: {
							enable: true,
						},
					},
				],
				down: [],
			},
		],
		feedbacks: [
			{
				feedbackId: ID.DIP,
				options: {
					enable: true,
				},
				style: {
					bgcolor: 0xff0000,
				},
			},
		],
	}

	presets['MIX'] = {
		type: 'simple',
		name: 'MIX',
		style: {
			text: 'MIX',
			size: 'auto',
			color: 0xffffff,
			bgcolor: 0x000000,
			show_topbar: false,
		},
		steps: [
			{
				up: [
					{
						actionId: ID.MIX,
						options: {
							enable: true,
						},
					},
				],
				down: [],
			},
		],
		feedbacks: [
			{
				feedbackId: ID.MIX,
				options: {
					enable: true,
				},
				style: {
					bgcolor: 0xff0000,
				},
			},
		],
	}
	presets['INV'] = {
		type: 'simple',
		name: 'INV',
		style: {
			text: 'INV',
			size: 'auto',
			color: 0xffffff,
			bgcolor: 0x000000,
			show_topbar: false,
		},
		steps: [
			{
				up: [
					{
						actionId: ID.INV,
						options: {
							enable: true,
							toggle: true,
						},
					},
				],
				down: [],
			},
		],
		feedbacks: [
			{
				feedbackId: ID.INV,
				options: {
					enable: true,
				},
				style: {
					bgcolor: 0xff0000,
				},
			},
		],
	}
	presets['ALLAFV'] = {
		type: 'simple',
		name: 'ALLAFV',
		style: {
			text: 'ALLAFV',
			size: 'auto',
			color: 0xffffff,
			bgcolor: 0x000000,
			show_topbar: false,
		},
		steps: [
			{
				up: [
					{
						actionId: ID.AudioALLAFV,
						options: {},
					},
				],
				down: [],
			},
		],
		feedbacks: [],
	}
	presets['Record'] = {
		type: 'simple',
		name: 'Record',
		style: {
			text: '⭕️\nRecord',
			size: '18',
			color: 0xffffff,
			bgcolor: 0x000000,
			show_topbar: false,
		},
		steps: [
			{
				up: [
					{
						actionId: ID.StartRecording,
						options: {},
					},
				],
				down: [],
			},
		],
		feedbacks: [
			{
				feedbackId: ID.StartRecording,
				options: {
					enable: true,
				},
				style: {
					bgcolor: 0xff0000,
				},
			},
		],
	}
	for (const i of ON_AIR_NAME_OPTIONS) {
		for (const j of ON_AIR_STATUS_OPTIONS) {
			const name = j.label + i.label
			presets[name] = {
				type: 'simple',
				name: name,
				style: {
					text: title(i.label) + SEPARATOR + j.label,
					size: '18',
					color: 0xffffff,
					bgcolor: 0x000000,
					show_topbar: false,
				},
				steps: [
					{
						up: [
							{
								actionId: ID.OnAir,
								options: {
									name: i.id,
									status: j.id,
								},
							},
						],
						down: [],
					},
				],
				feedbacks: [
					{
						feedbackId: ID.OnAir,
						options: {
							name: i.id,
							status: j.id,
						},
						style: {
							bgcolor: 0xff0000,
						},
					},
				],
			}
		}
	}
	for (const i of [1, 2, 3, 4, 5, 6, 7, 8]) {
		const name = 'IN' + i
		presets[name] = buildAudioEnable(name, `AuView${i}` as keyof Audio, 'Enable', 'Volume')
		const name2 = 'AFV' + i
		presets[name2] = {
			type: 'simple',
			name: name2,
			style: {
				text: title(name) + SEPARATOR + 'AFV',
				size: 'auto',
				color: 0xffffff,
				bgcolor: 0x000000,
				show_topbar: false,
			},
			steps: [
				{
					up: [
						{
							actionId: ID.AudioAFV,
							options: {
								channel: `AuView${i}.AFV`,
								enable: true,
								toggle: true,
							},
						},
					],
					down: [],
				},
			],
			feedbacks: [
				{
					feedbackId: ID.AudioAFV,
					options: {
						channel: `AuView${i}.AFV`,
						enable: true,
					},
					style: {
						bgcolor: 0xff0000,
					},
				},
			],
		}
		for (const d of ['up', 'down']) {
			const pre = d == 'up' ? 'VOL+' : 'VOL-'
			presets[pre + i] = buildAudioVolume(title(name), `AuView${i}.Volume`, d)
		}
	}
	presets['PGMOUT'] = buildAudioEnable('PGMOUT', 'PGMOUT', 'Enable', 'Volume')
	presets['LINEIN'] = buildAudioEnable('LINEIN', 'LINEIN', 'Enable', 'Volume')
	presets['Earphone'] = buildAudioEnable('Earphone', 'Earphone', 'Enable', 'Volume')
	presets['MIC1'] = buildAudioEnable('MIC1', 'MICorXLR', 'MIC1Enable', 'MIC1Volume')
	presets['MIC2'] = buildAudioEnable('MIC2', 'MICorXLR', 'MIC2Enable', 'MIC2Volume')
	presets['XLR'] = buildAudioEnable('XLR', 'MICorXLR', 'XLREnable', 'XLRVolume')

	for (const i of ['up', 'down']) {
		const pre = i == 'up' ? 'VOL+' : 'VOL-'
		presets[pre + 'PGMOUT'] = buildAudioVolume(title('PGMOUT'), 'PGMOUT.Volume', i)
		presets[pre + 'LINEIN'] = buildAudioVolume(title('LINEIN'), 'LINEIN.Volume', i)
		presets[pre + 'Earphone'] = buildAudioVolume(title('Earphone'), 'Earphone.Volume', i)
		presets[pre + 'MIC1'] = buildAudioVolume(title('MIC1'), 'MICorXLR.MIC1Volume', i)
		presets[pre + 'MIC2'] = buildAudioVolume(title('MIC2'), 'MICorXLR.MIC2Volume', i)
		presets[pre + 'XLR'] = buildAudioVolume(title('XLR'), 'MICorXLR.XLRVolume', i)
	}
	for (const i of [1, 2, 3]) {
		const name = `Stream${i}`
		presets[name] = {
			type: 'simple',
			name: name,
			style: {
				text: title('Stream') + SEPARATOR + i,
				size: 'auto',
				color: 0xffffff,
				bgcolor: 0x000000,
				show_topbar: false,
			},
			steps: [
				{
					up: [
						{
							actionId: ID.StreamEnable,
							options: {
								channel: `StreamSettings${i}.StreamingEnable`,
								enable: true,
								toggle: true,
							},
						},
					],
					down: [],
				},
			],
			feedbacks: [
				{
					feedbackId: ID.StreamEnable,
					options: {
						channel: `StreamSettings${i}.StreamingEnable`,
						enable: true,
					},
					style: {
						bgcolor: 0xff0000,
					},
				},
			],
		}
	}

	if (s8xapi.system) {
		for (const v of OUTPUT_OPTIONS) {
			presets['HDMI1' + v.label] = buildOutput('HDMI1', v.label, v.id, ID.HDMIOUT1, ID.HDMIOUT1)
			presets['Stream' + v.label] = buildOutput('Stream', v.label, v.id, ID.StreamOut, ID.StreamOut)
			presets['UVC' + v.label] = buildOutput('UVC', v.label, v.id, ID.UVCOut, ID.UVCOut)

			if (s8xapi.system?.SystemSettings.NewBoard && s8xapi.system?.SystemSettings.NoDisplay) {
				presets['HDMI2' + v.label] = buildOutput('HDMI2', v.label, v.id, ID.HDMIMV, ID.HDMIMV)
				presets['SDI3' + v.label] = buildOutput('SDI3', v.label, v.id, ID.SDIOUT2, ID.SDIOUT2)
				presets['SDI4' + v.label] = buildOutput('SDI4', v.label, v.id, ID.SDIOUT3, ID.SDIOUT3)
			} else {
				presets['SDI2' + v.label] = buildOutput('SDI2', v.label, v.id, ID.SDIOUT2, ID.SDIOUT2)
				presets['SDI3' + v.label] = buildOutput('SDI3', v.label, v.id, ID.SDIOUT3, ID.SDIOUT3)
				if (!s8xapi.system?.SystemSettings.NewBoard) {
					presets['HDMI MV' + v.label] = buildOutput('HDMI MV', v.label, v.id, ID.HDMIMV, ID.HDMIMV)
				}
			}
		}
		for (const v of LCD_OPTIONS) {
			if (!(s8xapi.system?.SystemSettings.NewBoard && s8xapi.system?.SystemSettings.NoDisplay)) {
				presets['LCD' + v.label] = buildOutput('LCD', v.label, v.id, ID.LCDOutput, ID.LCDOutput)
			}
		}
	}

	return [structure, presets]
}
