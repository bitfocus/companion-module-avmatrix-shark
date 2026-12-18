import type { CompanionVariableDefinitions } from '@companion-module/base'

import type ModuleInstance from '../../main.js'

export type Resp = {
	code: number
	data: object
	message: string
}

export type Token = {
	token: string
	username: string
}

export type Keyboard = {
	ABMode: boolean
	AUTO: boolean
	CUT: boolean
	DSK: number
	FTB: boolean
	FTBWithMUTE: boolean
	INV: number
	KEY1: number
	KEY2: number
	KEY3: number
	LOGO: number
	MUTE: boolean
	NoSRCSwitch: boolean
	PGMSource: number
	PVWSource: number
	SwapCUTAUTO: boolean
	TBAR: number
	TBarEN: boolean
	Transitions: { DIP: boolean; MIX: boolean; WIPE1: boolean; WIPE2: boolean; WIPE3: boolean }
}

export type Codec = {
	DecodeSettings: {
		AUXInput: number
	}
	RecordSettings: {
		StartRecording: boolean
	}
	StreamSettings1: {
		StreamingEnable: boolean
	}
	StreamSettings2: {
		StreamingEnable: boolean
	}
	StreamSettings3: {
		StreamingEnable: boolean
	}
}

export type Audio = {
	AuView1: {
		AFV: boolean
		Delay: number
		Enable: boolean
		Volume: number
	}
	AuView2: {
		AFV: boolean
		Delay: number
		Enable: boolean
		Volume: number
	}
	AuView3: {
		AFV: boolean
		Delay: number
		Enable: boolean
		Volume: number
	}
	AuView4: {
		AFV: boolean
		Delay: number
		Enable: boolean
		Volume: number
	}
	AuView5: {
		AFV: boolean
		Delay: number
		Enable: boolean
		Volume: number
	}
	AuView6: {
		AFV: boolean
		Delay: number
		Enable: boolean
		Volume: number
	}
	AuView7: {
		AFV: boolean
		Delay: number
		Enable: boolean
		Volume: number
	}
	AuView8: {
		AFV: boolean
		Delay: number
		Enable: boolean
		Volume: number
	}
	AudioSetting: {
		ALLAFV: number
		Mute: boolean
		Reset: number
	}
	Earphone: {
		Enable: boolean
		Source: number
		Volume: number
	}
	LINEIN: {
		Delay: number
		Enable: boolean
		Volume: number
	}
	MICorXLR: {
		Delay: number
		MIC1Enable: boolean
		MIC1Guitar: boolean
		MIC1Pregain: number
		MIC1Volume: number
		MIC2Enable: boolean
		MIC2Guitar: boolean
		MIC2Pregain: number
		MIC2Volume: number
		Mode: number
		XLREnable: boolean
		XLRVolume: number
	}
	PGMOUT: {
		Enable: boolean
		Volume: number
	}
	SurroundBypass: number
}

export type Output = {
	FTB: { FTBButtonEnable: boolean; FTBWithMUTE: boolean; FTBorMUTESpeed: string }
	Format: {
		Brightness: number
		ColorSpace: number
		Contrast: number
		FrameRateMode: number
		PGMFormat: number
		SDIOUT2: number
		SDIOUT3: number
		Saturation: number
	}
	Interfaces: {
		HDMIMV: number
		HDMIOUT1: number
		IFSDIOUT2: number
		IFSDIOUT3: number
		LCDOutput: number
		StreamOut: number
		UVCOut: number
	}
}

export type System = {
	SystemSettings: {
		NewBoard: boolean
		NoDisplay: boolean
		S8E: boolean
	}
}

export function getVariableDefinitions(_self: ModuleInstance): CompanionVariableDefinitions {
	return {
		TBAR: { name: 'TBAR' },
		AuView1_Volume: { name: 'AuView1_Volume' },
		AuView2_Volume: { name: 'AuView2_Volume' },
		AuView3_Volume: { name: 'AuView3_Volume' },
		AuView4_Volume: { name: 'AuView4_Volume' },
		AuView5_Volume: { name: 'AuView5_Volume' },
		AuView6_Volume: { name: 'AuView6_Volume' },
		AuView7_Volume: { name: 'AuView7_Volume' },
		AuView8_Volume: { name: 'AuView8_Volume' },
		Earphone_Volume: { name: 'Earphone_Volume' },
		LINEIN_Volume: { name: 'LINEIN_Volume' },
		MICorXLR_MIC1Volume: { name: 'MICorXLR_MIC1Volume' },
		MICorXLR_MIC2Volume: { name: 'MICorXLR_MIC2Volume' },
		MICorXLR_XLRVolume: { name: 'MICorXLR_XLRVolume' },
		PGMOUT_Volume: { name: 'PGMOUT_Volume' },
	}
}
