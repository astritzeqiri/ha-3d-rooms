// shared/marker-icon-paths.mjs
var e = {
	"mdi:lightbulb": "M12,2A7,7 0 0,0 5,9C5,11.38 6.19,13.47 8,14.74V17A1,1 0 0,0 9,18H15A1,1 0 0,0 16,17V14.74C17.81,13.47 19,11.38 19,9A7,7 0 0,0 12,2M9,21A1,1 0 0,0 10,22H14A1,1 0 0,0 15,21V20H9V21Z",
	"mdi:lightbulb-outline": "M12,2A7,7 0 0,1 19,9C19,11.38 17.81,13.47 16,14.74V17A1,1 0 0,1 15,18H9A1,1 0 0,1 8,17V14.74C6.19,13.47 5,11.38 5,9A7,7 0 0,1 12,2M9,21V20H15V21A1,1 0 0,1 14,22H10A1,1 0 0,1 9,21M12,4A5,5 0 0,0 7,9C7,11.05 8.23,12.81 10,13.58V16H14V13.58C15.77,12.81 17,11.05 17,9A5,5 0 0,0 12,4Z",
	"mdi:ceiling-light": "M8,9H11V4H13V9H16L20,17H4L8,9M14,18A2,2 0 0,1 12,20A2,2 0 0,1 10,18H14Z",
	"mdi:lamp": "M8,2H16L20,14H4L8,2M11,15H13V20H18V22H6V20H11V15Z",
	"mdi:floor-lamp": "M15,2L17,9H7L9,2M11,10H13V20H16V22H8V20H11V10Z",
	"mdi:desk-lamp": "M10.85,2L9.18,4.5L10.32,5.25L7.14,10C7.1,10 7.05,10 7,10A2,2 0 0,0 5,12C5,12.94 5.66,13.75 6.58,13.95L10.62,20H7V22H17V20H13L8.53,13.28C8.83,12.92 9,12.47 9,12C9,11.7 8.93,11.4 8.8,11.13L12,6.37C11.78,8.05 12.75,9.89 14.45,11L18.89,4.37C17.2,3.24 15.12,3.04 13.65,3.87L10.85,2M18.33,7L16.67,9.5C17.35,9.95 18.29,9.77 18.75,9.08C19.21,8.39 19,7.46 18.33,7Z",
	"mdi:wall-sconce": "M11,4L7,13H19L15,4H11M4,14V22H6V19H14V14H12V17H6V14H4Z",
	"mdi:outdoor-lamp": "M15 22H13C11.9 22 11 21.1 11 20V15H17V20C17 21.1 16.1 22 15 22M7 14H21L15 9.71V6C15 4.39 13.94 2 11 2S7 4.39 7 6C7 6.45 6.81 7 6 7H5V3H3V12H5V9H6C8.2 9 9 7.21 9 6C9 5.67 9.1 4 11 4C12.83 4 13 5.54 13 6V9.71L7 14Z",
	"mdi:led-strip": "M2.81,8.46L14.83,20.5L15.54,19.78L16.95,21.19L18.36,19.78L16.95,18.36L18.36,16.95L19.78,18.36L21.19,16.95L19.78,15.54L20.5,14.83L8.46,2.81L2.81,8.46M5.64,8.46L8.46,5.64L17.66,14.83L14.83,17.66L5.64,8.46M7.05,8.46L8.46,9.88L9.88,8.46L8.46,7.05L7.05,8.46M9.17,10.59L10.59,12L12,10.59L10.59,9.17L9.17,10.59M11.29,12.71L12.71,14.12L14.12,12.71L12.71,11.29L11.29,12.71M13.41,14.83L14.83,16.24L16.24,14.83L14.83,13.41L13.41,14.83Z",
	"mdi:string-lights": "M22.56 11.39C22.36 10.59 21.82 9.85 21.05 9.44L20.63 7.74C21.11 7.58 21.57 7.41 22 7.23V5C20 6.07 16.53 7.03 12 7.03S4 6.07 2 5V7.23C2.43 7.41 2.89 7.58 3.37 7.74L2.95 9.44C2.18 9.85 1.64 10.59 1.44 11.39C.905 13.57 .385 17.31 2.92 17.93C4 18.2 6 17.89 7.27 12.82C7.46 12 7.33 11.12 6.84 10.39L7.26 8.67C8.14 8.81 9.05 8.9 10 8.96V10.74C9.35 11.33 9 12.17 9 13C9 15.24 9.39 19 12 19C13.12 19 15 18.22 15 13C15 12.17 14.65 11.33 14 10.74V8.96C14.95 8.9 15.86 8.81 16.74 8.67L17.16 10.39C16.67 11.12 16.54 12 16.73 12.82C18 17.89 20 18.2 21.08 17.93C23.61 17.31 23.09 13.57 22.56 11.39M5.81 12.47C5.81 12.47 4.74 16.84 3.28 16.5C1.82 16.12 2.9 11.75 2.9 11.75S3.26 10.29 4.71 10.65 5.81 12.47 5.81 12.47M12 17.5C10.5 17.5 10.5 13 10.5 13S10.5 11.5 12 11.5 13.5 13 13.5 13 13.5 17.5 12 17.5M20.72 16.5C19.27 16.84 18.19 12.47 18.19 12.47S17.83 11 19.29 10.65 21.1 11.75 21.1 11.75 22.18 16.12 20.72 16.5Z",
	"mdi:door": "M8,3C6.89,3 6,3.89 6,5V21H18V5C18,3.89 17.11,3 16,3H8M8,5H16V19H8V5M13,11V13H15V11H13Z",
	"mdi:door-open": "M12,3C10.89,3 10,3.89 10,5H3V19H2V21H22V19H21V5C21,3.89 20.11,3 19,3H12M12,5H19V19H12V5M5,11H7V13H5V11Z",
	"mdi:door-sliding": "M10 13H8V11H10V13M16 11H14V13H16V11M21 19V21H3V19H4V5C4 3.9 4.9 3 6 3H18C19.1 3 20 3.9 20 5V19H21M11 5H6V19H11V5M18 5H13V19H18V5Z",
	"mdi:garage": "M19,20H17V11H7V20H5V9L12,5L19,9V20M8,12H16V14H8V12M8,15H16V17H8V15M16,18V20H8V18H16Z",
	"mdi:window-closed-variant": "M21 20V2H3V20H1V23H23V20M19 4V11H13V4M5 4H11V11H5M5 20V13H11V20M13 20V13H19V20Z",
	"mdi:window-open-variant": "M21 20V2H3V20H1V23H23V20M19 4V11H17V4M5 4H7V11H5M5 20V13H7V20M9 20V4H15V20M17 20V13H19V20Z",
	"mdi:blinds-horizontal": "M20 19V3H4V19H2V21H22V19H20M16 9H18V11H16V9M14 11H6V9H14V11M18 7H16V5H18V7M14 5V7H6V5H14M6 19V13H14V14.82C13.55 15.14 13.25 15.66 13.25 16.25C13.25 17.22 14.03 18 15 18S16.75 17.22 16.75 16.25C16.75 15.66 16.45 15.13 16 14.82V13H18V19H6Z",
	"mdi:roller-shade": "M20 19V3H4V19H2V21H22V19H20M6 19V13H11V14.8C10.6 15.1 10.2 15.6 10.2 16.2C10.2 17.2 11 18 12 18S13.8 17.2 13.8 16.2C13.8 15.6 13.5 15.1 13 14.8V13H18V19H6Z",
	"mdi:curtains": "M23 3H1V1H23V3M2 22H6C6 19 4 17 4 17C10 13 11 4 11 4H2V22M22 4H13C13 4 14 13 20 17C20 17 18 19 18 22H22V4Z",
	"mdi:lock": "M12,17A2,2 0 0,0 14,15C14,13.89 13.1,13 12,13A2,2 0 0,0 10,15A2,2 0 0,0 12,17M18,8A2,2 0 0,1 20,10V20A2,2 0 0,1 18,22H6A2,2 0 0,1 4,20V10C4,8.89 4.9,8 6,8H7V6A5,5 0 0,1 12,1A5,5 0 0,1 17,6V8H18M12,3A3,3 0 0,0 9,6V8H15V6A3,3 0 0,0 12,3Z",
	"mdi:lock-open-variant": "M18 1C15.24 1 13 3.24 13 6V8H4C2.9 8 2 8.89 2 10V20C2 21.11 2.9 22 4 22H16C17.11 22 18 21.11 18 20V10C18 8.9 17.11 8 16 8H15V6C15 4.34 16.34 3 18 3C19.66 3 21 4.34 21 6V8H23V6C23 3.24 20.76 1 18 1M10 13C11.1 13 12 13.89 12 15C12 16.11 11.11 17 10 17C8.9 17 8 16.11 8 15C8 13.9 8.9 13 10 13Z",
	"mdi:air-conditioner": "M6.59,0.66C8.93,-1.15 11.47,1.06 12.04,4.5C12.47,4.5 12.89,4.62 13.27,4.84C13.79,4.24 14.25,3.42 14.07,2.5C13.65,0.35 16.06,-1.39 18.35,1.58C20.16,3.92 17.95,6.46 14.5,7.03C14.5,7.46 14.39,7.89 14.16,8.27C14.76,8.78 15.58,9.24 16.5,9.06C18.63,8.64 20.38,11.04 17.41,13.34C15.07,15.15 12.53,12.94 11.96,9.5C11.53,9.5 11.11,9.37 10.74,9.15C10.22,9.75 9.75,10.58 9.93,11.5C10.35,13.64 7.94,15.39 5.65,12.42C3.83,10.07 6.05,7.53 9.5,6.97C9.5,6.54 9.63,6.12 9.85,5.74C9.25,5.23 8.43,4.76 7.5,4.94C5.37,5.36 3.62,2.96 6.59,0.66M5,16H7A2,2 0 0,1 9,18V24H7V22H5V24H3V18A2,2 0 0,1 5,16M5,18V20H7V18H5M12.93,16H15L12.07,24H10L12.93,16M18,16H21V18H18V22H21V24H18A2,2 0 0,1 16,22V18A2,2 0 0,1 18,16Z",
	"mdi:fan": "M12,11A1,1 0 0,0 11,12A1,1 0 0,0 12,13A1,1 0 0,0 13,12A1,1 0 0,0 12,11M12.5,2C17,2 17.11,5.57 14.75,6.75C13.76,7.24 13.32,8.29 13.13,9.22C13.61,9.42 14.03,9.73 14.35,10.13C18.05,8.13 22.03,8.92 22.03,12.5C22.03,17 18.46,17.1 17.28,14.73C16.78,13.74 15.72,13.3 14.79,13.11C14.59,13.59 14.28,14 13.88,14.34C15.87,18.03 15.08,22 11.5,22C7,22 6.91,18.42 9.27,17.24C10.25,16.75 10.69,15.71 10.89,14.79C10.4,14.59 9.97,14.27 9.65,13.87C5.96,15.85 2,15.07 2,11.5C2,7 5.56,6.89 6.74,9.26C7.24,10.25 8.29,10.68 9.22,10.87C9.41,10.39 9.73,9.97 10.14,9.65C8.15,5.96 8.94,2 12.5,2Z",
	"mdi:thermometer": "M15 13V5A3 3 0 0 0 9 5V13A5 5 0 1 0 15 13M12 4A1 1 0 0 1 13 5V8H11V5A1 1 0 0 1 12 4Z",
	"mdi:radiator": "M7.95,3L6.53,5.19L7.95,7.4H7.94L5.95,10.5L4.22,9.6L5.64,7.39L4.22,5.19L6.22,2.09L7.95,3M13.95,2.89L12.53,5.1L13.95,7.3L13.94,7.31L11.95,10.4L10.22,9.5L11.64,7.3L10.22,5.1L12.22,2L13.95,2.89M20,2.89L18.56,5.1L20,7.3V7.31L18,10.4L16.25,9.5L17.67,7.3L16.25,5.1L18.25,2L20,2.89M2,22V14A2,2 0 0,1 4,12H20A2,2 0 0,1 22,14V22H20V20H4V22H2M6,14A1,1 0 0,0 5,15V17A1,1 0 0,0 6,18A1,1 0 0,0 7,17V15A1,1 0 0,0 6,14M10,14A1,1 0 0,0 9,15V17A1,1 0 0,0 10,18A1,1 0 0,0 11,17V15A1,1 0 0,0 10,14M14,14A1,1 0 0,0 13,15V17A1,1 0 0,0 14,18A1,1 0 0,0 15,17V15A1,1 0 0,0 14,14M18,14A1,1 0 0,0 17,15V17A1,1 0 0,0 18,18A1,1 0 0,0 19,17V15A1,1 0 0,0 18,14Z",
	"mdi:television": "M21,17H3V5H21M21,3H3A2,2 0 0,0 1,5V17A2,2 0 0,0 3,19H8V21H16V19H21A2,2 0 0,0 23,17V5A2,2 0 0,0 21,3Z",
	"mdi:speaker": "M12,12A3,3 0 0,0 9,15A3,3 0 0,0 12,18A3,3 0 0,0 15,15A3,3 0 0,0 12,12M12,20A5,5 0 0,1 7,15A5,5 0 0,1 12,10A5,5 0 0,1 17,15A5,5 0 0,1 12,20M12,4A2,2 0 0,1 14,6A2,2 0 0,1 12,8C10.89,8 10,7.1 10,6C10,4.89 10.89,4 12,4M17,2H7C5.89,2 5,2.89 5,4V20A2,2 0 0,0 7,22H17A2,2 0 0,0 19,20V4C19,2.89 18.1,2 17,2Z",
	"mdi:power-plug": "M16,7V3H14V7H10V3H8V7H8C7,7 6,8 6,9V14.5L9.5,18V21H14.5V18L18,14.5V9C18,8 17,7 16,7Z",
	"mdi:power": "M16.56,5.44L15.11,6.89C16.84,7.94 18,9.83 18,12A6,6 0 0,1 12,18A6,6 0 0,1 6,12C6,9.83 7.16,7.94 8.88,6.88L7.44,5.44C5.36,6.88 4,9.28 4,12A8,8 0 0,0 12,20A8,8 0 0,0 20,12C20,9.28 18.64,6.88 16.56,5.44M13,3H11V13H13",
	"mdi:flash": "M7,2V13H10V22L17,10H13L17,2H7Z",
	"mdi:play": "M8,5.14V19.14L19,12.14L8,5.14Z",
	"mdi:desk": "M3 6H21C21.55 6 22 6.45 22 7C22 7.55 21.55 8 21 8V19H19V17H15V19H13V8H5V19H3V8C2.45 8 2 7.55 2 7C2 6.45 2.45 6 3 6M16 10.5V11H18V10.5C18 10.22 17.78 10 17.5 10H16.5C16.22 10 16 10.22 16 10.5M16 14.5V15H18V14.5C18 14.22 17.78 14 17.5 14H16.5C16.22 14 16 14.22 16 14.5Z",
	"mdi:bed": "M19,7H11V14H3V5H1V20H3V17H21V20H23V11A4,4 0 0,0 19,7M7,13A3,3 0 0,0 10,10A3,3 0 0,0 7,7A3,3 0 0,0 4,10A3,3 0 0,0 7,13Z",
	"mdi:sofa": "M12.5 7C12.5 5.89 13.39 5 14.5 5H18C19.1 5 20 5.9 20 7V9.16C18.84 9.57 18 10.67 18 11.97V14H12.5V7M6 11.96V14H11.5V7C11.5 5.89 10.61 5 9.5 5H6C4.9 5 4 5.9 4 7V9.15C5.16 9.56 6 10.67 6 11.96M20.66 10.03C19.68 10.19 19 11.12 19 12.12V15H5V12C5 10.9 4.11 10 3 10S1 10.9 1 12V17C1 18.1 1.9 19 3 19V21H5V19H19V21H21V19C22.1 19 23 18.1 23 17V12C23 10.79 21.91 9.82 20.66 10.03Z",
	"mdi:home": "M10,20V14H14V20H19V12H22L12,3L2,12H5V20H10Z",
	"mdi:star": "M12,17.27L18.18,21L16.54,13.97L22,9.24L14.81,8.62L12,2L9.19,8.62L2,9.24L7.45,13.97L5.82,21L12,17.27Z"
}, t = [
	["Lights", [
		[
			"mdi:lightbulb",
			"Bulb",
			e["mdi:lightbulb"]
		],
		[
			"mdi:lightbulb-outline",
			"Bulb outline",
			e["mdi:lightbulb-outline"]
		],
		[
			"mdi:ceiling-light",
			"Ceiling light",
			e["mdi:ceiling-light"]
		],
		[
			"mdi:lamp",
			"Table lamp",
			e["mdi:lamp"]
		],
		[
			"mdi:floor-lamp",
			"Floor lamp",
			e["mdi:floor-lamp"]
		],
		[
			"mdi:desk-lamp",
			"Desk lamp",
			e["mdi:desk-lamp"]
		],
		[
			"mdi:wall-sconce",
			"Wall light",
			e["mdi:wall-sconce"]
		],
		[
			"mdi:outdoor-lamp",
			"Outdoor light",
			e["mdi:outdoor-lamp"]
		],
		[
			"mdi:led-strip",
			"LED strip",
			e["mdi:led-strip"]
		],
		[
			"mdi:string-lights",
			"String lights",
			e["mdi:string-lights"]
		]
	]],
	["Doors & windows", [
		[
			"mdi:door",
			"Door",
			e["mdi:door"]
		],
		[
			"mdi:door-open",
			"Open door",
			e["mdi:door-open"]
		],
		[
			"mdi:door-sliding",
			"Sliding door",
			e["mdi:door-sliding"]
		],
		[
			"mdi:garage",
			"Garage",
			e["mdi:garage"]
		],
		[
			"mdi:window-closed-variant",
			"Window",
			e["mdi:window-closed-variant"]
		],
		[
			"mdi:window-open-variant",
			"Open window",
			e["mdi:window-open-variant"]
		],
		[
			"mdi:blinds-horizontal",
			"Blinds",
			e["mdi:blinds-horizontal"]
		],
		[
			"mdi:roller-shade",
			"Roller shade",
			e["mdi:roller-shade"]
		],
		[
			"mdi:curtains",
			"Curtains",
			e["mdi:curtains"]
		],
		[
			"mdi:lock",
			"Lock",
			e["mdi:lock"]
		],
		[
			"mdi:lock-open-variant",
			"Unlocked",
			e["mdi:lock-open-variant"]
		]
	]],
	["Other", [
		[
			"mdi:air-conditioner",
			"Air conditioner",
			e["mdi:air-conditioner"]
		],
		[
			"mdi:fan",
			"Fan",
			e["mdi:fan"]
		],
		[
			"mdi:thermometer",
			"Thermometer",
			e["mdi:thermometer"]
		],
		[
			"mdi:radiator",
			"Radiator",
			e["mdi:radiator"]
		],
		[
			"mdi:television",
			"TV",
			e["mdi:television"]
		],
		[
			"mdi:speaker",
			"Speaker",
			e["mdi:speaker"]
		],
		[
			"mdi:power-plug",
			"Plug",
			e["mdi:power-plug"]
		],
		[
			"mdi:power",
			"Power",
			e["mdi:power"]
		],
		[
			"mdi:flash",
			"Flash",
			e["mdi:flash"]
		],
		[
			"mdi:play",
			"Play",
			e["mdi:play"]
		],
		[
			"mdi:desk",
			"Desk",
			e["mdi:desk"]
		],
		[
			"mdi:bed",
			"Bed",
			e["mdi:bed"]
		],
		[
			"mdi:sofa",
			"Sofa",
			e["mdi:sofa"]
		],
		[
			"mdi:home",
			"Home",
			e["mdi:home"]
		],
		[
			"mdi:star",
			"Star",
			e["mdi:star"]
		]
	]]
], n = new Map(t.flatMap(([, e]) => e.map(([e, t, n]) => [e, {
	label: t,
	path: n
}]))), r = /^[a-z0-9][a-z0-9_-]{0,31}:[A-Za-z0-9][A-Za-z0-9_.-]{0,95}$/;
function i(e) {
	return typeof e == "string" && r.test(e);
}
function a(e) {
	let t = n.get(e);
	return t ? `<path d="${t.path}"/>` : void 0;
}
function o(e = {}, t = {}, n = !1) {
	return n ? e.icon ?? t.icon : e.icon_off ?? e.icon ?? t.iconOff ?? t.icon;
}
var s = {
	min: 24,
	max: 64,
	standard: 32
}, c = /^[a-z_][a-z0-9_]*\.[a-z0-9_]+$/, l = /^[a-z0-9][a-z0-9_-]{0,79}$/, u = [
	"icon",
	"chip",
	"value"
], d = [
	"is",
	"above",
	"below"
], f = /^[a-zA-Z0-9_]{1,64}$/, p = /^#[0-9a-f]{6}$/i, m = [
	"display",
	"show_name",
	"attribute",
	"precision",
	"unit",
	"rules"
];
function h(e) {
	if (!Array.isArray(e) || e.length > 12) throw Error("Use at most 12 value rules for one entity.");
	return e.map((e) => {
		if (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).some((e) => ![
			"test",
			"value",
			"text",
			"color"
		].includes(e)) || !d.includes(e.test)) throw Error("Invalid value rule.");
		if (e.test === "is") {
			if (typeof e.value != "string" || !e.value.length || e.value.length > 64) throw Error("A value rule needs a state of at most 64 characters.");
		} else if (typeof e.value != "number" || !Number.isFinite(e.value)) throw Error("Above and below rules need a number.");
		if (e.text !== void 0 && (typeof e.text != "string" || e.text.length > 40)) throw Error("A value rule's text must be at most 40 characters.");
		if (e.color !== void 0 && !p.test(e.color)) throw Error("A value rule's colour must look like #ff9800.");
		let t = e.text?.trim();
		if (!t && !e.color) throw Error("A value rule needs a text, a colour or both.");
		return {
			test: e.test,
			value: e.value,
			...t ? { text: t } : {},
			...e.color ? { color: e.color.toLowerCase() } : {}
		};
	});
}
function g(e) {
	if (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).length > 48) throw Error("Use at most 48 extra entities in one view.");
	let t = {};
	for (let [n, r] of Object.entries(e)) {
		if (!l.test(n) || ["constructor", "prototype"].includes(n) || !r || typeof r != "object" || Array.isArray(r) || Object.keys(r).some((e) => ![
			"entity",
			"position",
			"room",
			"name",
			"icon",
			"icon_off",
			"size",
			"show_state",
			"visible",
			...m
		].includes(e))) throw Error("Invalid extra entity settings.");
		if (typeof r.entity != "string" || r.entity.length > 255 || !c.test(r.entity)) throw Error("Choose a Home Assistant entity such as sensor.hallway.");
		if (!Array.isArray(r.position) || r.position.length !== 3 || r.position.some((e) => !Number.isFinite(e) || Math.abs(e) > 1e3)) throw Error("An extra entity position must be three numbers.");
		if (r.room !== void 0 && !l.test(r.room)) throw Error("Invalid room for an extra entity.");
		if (r.name !== void 0 && (typeof r.name != "string" || r.name.length > 80)) throw Error("An extra entity name must be at most 80 characters.");
		if (r.icon_off !== void 0 && !i(r.icon_off) || r.icon !== void 0 && !i(r.icon)) throw Error("Choose a Home Assistant icon such as mdi:thermometer or local:front-door.");
		if (r.size !== void 0 && (!Number.isInteger(r.size) || r.size < s.min || r.size > s.max)) throw Error(`An extra entity size must be ${s.min}–${s.max} pixels.`);
		if (r.show_state !== void 0 && typeof r.show_state != "boolean") throw Error("Showing the state must be true or false.");
		if (r.visible !== void 0 && typeof r.visible != "boolean") throw Error("Visibility must be true or false.");
		if (r.display !== void 0 && !u.includes(r.display)) throw Error("Show an extra entity as an icon, a chip or a value.");
		if (r.show_name !== void 0 && typeof r.show_name != "boolean") throw Error("Showing the name must be true or false.");
		if (r.attribute !== void 0 && (typeof r.attribute != "string" || !f.test(r.attribute))) throw Error("Choose an attribute such as current_temperature.");
		if (r.precision !== void 0 && (!Number.isInteger(r.precision) || r.precision < 0 || r.precision > 4)) throw Error("Decimals must be 0–4.");
		if (r.unit !== void 0 && (typeof r.unit != "string" || r.unit.length > 16)) throw Error("A unit must be at most 16 characters.");
		let e = r.rules === void 0 ? void 0 : h(r.rules), a = r.name?.trim();
		t[n] = {
			entity: r.entity,
			position: [...r.position],
			...r.room ? { room: r.room } : {},
			...a ? { name: a } : {},
			...r.icon ? { icon: r.icon } : {},
			...r.icon_off ? { icon_off: r.icon_off } : {},
			...r.size === void 0 ? {} : { size: r.size },
			...r.show_state === void 0 ? {} : { show_state: r.show_state },
			...r.visible === void 0 ? {} : { visible: r.visible },
			...r.display && r.display !== "icon" ? { display: r.display } : {},
			...r.show_name === void 0 ? {} : { show_name: r.show_name },
			...r.attribute ? { attribute: r.attribute } : {},
			...r.precision === void 0 ? {} : { precision: r.precision },
			...r.unit === void 0 ? {} : { unit: r.unit.trim() },
			...e?.length ? { rules: e } : {}
		};
	}
	return t;
}
function _(e = {}, t = {}) {
	let n = e.display || "icon";
	return {
		...e,
		display: n,
		show_name: e.show_name ?? n === "chip",
		size: e.size ?? t?.size ?? s.standard,
		show_state: e.show_state ?? t?.show_label ?? !0,
		visible: e.visible ?? t?.visible ?? !0
	};
}
var v = /* @__PURE__ */ new Set([
	"light",
	"switch",
	"input_boolean",
	"fan",
	"automation",
	"script",
	"siren",
	"humidifier"
]), y = {
	button: "press",
	input_button: "press",
	scene: "turn_on"
};
function b(e) {
	let t = String(e || "").split(".")[0];
	return v.has(t) ? {
		domain: t,
		service: t === "script" ? "turn_on" : "toggle"
	} : y[t] ? {
		domain: t,
		service: y[t]
	} : null;
}
var x = /* @__PURE__ */ new Set([
	"on",
	"open",
	"opening",
	"closing",
	"home",
	"playing",
	"heat",
	"cool",
	"heat_cool",
	"auto",
	"dry",
	"fan_only",
	"cleaning",
	"detected"
]);
function S(e) {
	let { state: t, attributes: n = {} } = e;
	if (n.device_class === "timestamp") {
		let e = new Date(t);
		if (!Number.isNaN(e.getTime())) {
			let t = e.toDateString() === (/* @__PURE__ */ new Date()).toDateString();
			return e.toLocaleString(void 0, {
				...t ? {} : { weekday: "short" },
				hour: "2-digit",
				minute: "2-digit"
			});
		}
	}
	let r = n.unit_of_measurement;
	return r ? `${t} ${r}` : String(t).replace(/_/g, " ");
}
var C = /^[A-Z]{3}$/;
function w(e, t, n, r) {
	let i = t === void 0 ? {} : {
		minimumFractionDigits: t,
		maximumFractionDigits: t
	};
	if (r) try {
		return new Intl.NumberFormat(void 0, {
			style: "currency",
			currency: r,
			...i
		}).format(e);
	} catch {}
	let a = new Intl.NumberFormat(void 0, i).format(e);
	return n ? `${a} ${n}` : a;
}
function T(e, t) {
	let n = typeof t == "number" ? t : Number(t), r = t !== "" && t !== null && Number.isFinite(n);
	return (e || []).find((e) => e.test === "is" ? String(t ?? "").toLowerCase() === e.value.toLowerCase() : r && (e.test === "above" ? n > e.value : n < e.value)) || null;
}
function E(e, t, n = {}) {
	let r = e.attributes || {}, i = n.attribute, a = i ? r[i] : e.state, o = typeof a == "number" ? a : Number(a), s = a !== "" && a != null && Number.isFinite(o), c = i ? void 0 : r.unit_of_measurement, l = n.unit ?? c, u;
	if (s && n.precision !== void 0) u = w(o, n.precision, l, n.unit === void 0 && r.device_class === "monetary" && C.test(c || "") ? c : void 0);
	else if (i) u = a == null ? "—" : s ? w(o, void 0, l) : typeof a == "object" ? JSON.stringify(a) : String(a).replace(/_/g, " ");
	else {
		try {
			u = t?.(e);
		} catch {
			u = void 0;
		}
		u ||= S(e), n.unit !== void 0 && c && (u = u.endsWith(c) ? (u.slice(0, -c.length).trim() + " " + l).trim() : s ? w(o, void 0, l) : u);
	}
	let d = T(n.rules, a);
	return d?.text && (u = d.text.replace(/\{value\}/g, u)), {
		text: u,
		color: d?.color || null
	};
}
function D(e, t, n = {}) {
	if (!e) return {
		active: !1,
		unavailable: !0,
		badge: "?",
		description: "not found",
		value: "?",
		color: null
	};
	let r = ["unavailable", "unknown"].includes(e.state), { text: i, color: a } = E(e, t, n), o = e.entity_id.split(".")[0];
	return {
		active: !r && (o === "lock" ? e.state === "locked" : x.has(e.state) && o !== "sensor"),
		unavailable: r,
		badge: i.length > 14 ? i.slice(0, 13) + "…" : i,
		description: i,
		value: i.length > 40 ? i.slice(0, 39) + "…" : i,
		color: a
	};
}
function O(e, t) {
	return e.visible === !1 ? !1 : !e.room || !t || t.has(e.room);
}
var k = {
	temperature: "mdi:thermometer",
	humidity: "mdi:water-percent",
	timestamp: "mdi:clock-outline",
	power: "mdi:flash",
	energy: "mdi:lightning-bolt",
	battery: "mdi:battery",
	illuminance: "mdi:brightness-5",
	pressure: "mdi:gauge",
	carbon_dioxide: "mdi:molecule-co2",
	door: "mdi:door",
	garage_door: "mdi:garage",
	garage: "mdi:garage",
	window: "mdi:window-closed",
	motion: "mdi:motion-sensor",
	occupancy: "mdi:home-account",
	moisture: "mdi:water",
	smoke: "mdi:smoke-detector"
}, A = {
	sensor: "mdi:eye",
	binary_sensor: "mdi:checkbox-blank-circle-outline",
	switch: "mdi:toggle-switch-variant",
	input_boolean: "mdi:toggle-switch-variant",
	light: "mdi:lightbulb",
	cover: "mdi:window-shutter",
	lock: "mdi:lock",
	climate: "mdi:thermostat",
	fan: "mdi:fan",
	media_player: "mdi:cast",
	scene: "mdi:palette",
	script: "mdi:script-text",
	automation: "mdi:robot",
	button: "mdi:gesture-tap-button",
	input_button: "mdi:gesture-tap-button",
	person: "mdi:account",
	device_tracker: "mdi:account",
	camera: "mdi:video",
	vacuum: "mdi:robot-vacuum",
	weather: "mdi:weather-partly-cloudy",
	sun: "mdi:white-balance-sunny",
	number: "mdi:ray-vertex",
	input_number: "mdi:ray-vertex",
	select: "mdi:format-list-bulleted",
	input_select: "mdi:format-list-bulleted",
	alarm_control_panel: "mdi:shield-home",
	water_heater: "mdi:water-boiler",
	humidifier: "mdi:air-humidifier",
	siren: "mdi:bullhorn",
	update: "mdi:package-up"
};
function j(e, t) {
	let n = String(e || "").split(".")[0];
	return k[t?.attributes?.device_class] || A[n] || "mdi:information-outline";
}
function M(e) {
	let t = e?.entity_id || "";
	return {
		battery_charging: "mdi:battery-charging",
		duration: "mdi:timer-outline",
		connectivity: "mdi:check-network-outline",
		problem: "mdi:alert-circle-outline",
		area: "mdi:texture-box",
		running: "mdi:play-circle-outline"
	}[e?.attributes?.device_class] || {
		time: "mdi:clock-outline",
		input_datetime: "mdi:clock-outline"
	}[t.split(".")[0]] || j(t, e);
}
// shared/vacuum.mjs
var N = {
	cleaning: "Cleaning",
	docked: "Docked",
	idle: "Idle",
	paused: "Paused",
	returning: "Returning",
	error: "Error"
};
Object.values({
	start: {
		service: "start",
		feature: 8192,
		capability: "start"
	},
	pause: {
		service: "pause",
		feature: 4,
		capability: "pause"
	},
	stop: {
		service: "stop",
		feature: 8,
		capability: "stop"
	},
	return_to_base: {
		service: "return_to_base",
		feature: 16,
		capability: "return_home"
	},
	locate: {
		service: "locate",
		feature: 512,
		capability: "locate"
	}
}).map((e) => e.capability);
function P(e) {
	let t = e?.state, n = !e || !/^vacuum\./.test(e.entity_id || "") || !(t in N), r = e?.attributes?.battery_level;
	return {
		state: n ? void 0 : t,
		label: n ? "Unavailable" : N[t],
		cleaning: t === "cleaning",
		returning: t === "returning",
		docked: t === "docked",
		paused: t === "paused",
		error: t === "error",
		active: t === "cleaning" || t === "returning",
		battery: Number.isFinite(r) ? r : void 0,
		features: Number.isFinite(e?.attributes?.supported_features) ? e.attributes.supported_features : 0,
		unavailable: n
	};
}
function F(e) {
	let [t = 0, , n = 1] = e?.facing || [], r = Math.hypot(t, n);
	return r > 1e-6 ? [
		t / r,
		0,
		n / r
	] : [
		0,
		0,
		1
	];
}
function I(e, t = []) {
	let n = e?.members?.length ? e.members.map((e) => [e.model, e.areaId]) : [[e?.id, e?.areaId]], r = [];
	for (let e of t) for (let [t, i] of n) e && i === e && t && !r.includes(t) && r.push(t);
	return r;
}
var L = /^(switch|input_boolean|binary_sensor|fan)\./;
function R(e = [], t = {}, n = () => null, r = []) {
	return e.filter((e) => !r.includes(e) && L.test(e) && !n(e) && t?.[e]?.state === "on");
}
var z = (e, t) => typeof e == "string" && typeof t == "string" && e.trim().toLocaleLowerCase() === t.trim().toLocaleLowerCase();
function B(e) {
	let t = e?.state;
	return typeof t == "string" && t.trim() && ![
		"unknown",
		"unavailable",
		"none"
	].includes(t) ? t : null;
}
function V(e, t = {}) {
	if (!e) return null;
	let { segments: n = [], mapping: r = {}, areas: i = [] } = t, a = n.filter((t) => z(t?.name, e)).map((e) => e.id);
	if (a.length) {
		for (let [e, t] of Object.entries(r || {})) if ([t].flat().some((e) => a.includes(e))) return e;
	}
	return i.find((t) => z(t?.name, e) || (t?.aliases || []).some((t) => z(t, e)))?.area_id ?? null;
}
function H(e, t, n = {}) {
	if (!e || !t) return null;
	let r = V(t, n);
	if (r) {
		let [t] = I(e, [r]);
		if (t) return { room: t };
	}
	let i = (e.members?.length ? e.members.map((t) => [t.model, e.roomTitles?.[t.model] || e.controls?.find((e) => e.sourceModel === t.model)?.roomTitle]) : [[e.id, e.title]]).find(([e, n]) => e && z(n, t));
	return i ? { room: i[0] } : r ? { away: !0 } : null;
}
export { I as a, _ as c, b as d, M as f, o as g, a as h, H as i, O as l, i as m, F as n, P as o, g as p, R as r, j as s, B as t, D as u };
