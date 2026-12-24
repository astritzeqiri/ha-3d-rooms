# 0.65.0 — a small Undo and vibrations, 2026-12-24

Released as 0.65.0, based on 0.64.0. `_offerUndo` draws a button in the free part of the bottom bar (`_controlsBounds`, `_placeUndo`: beside the lowest row, icon only when tight, above when full); a single light offers none and ends an older offer. `dashboard/haptics.mjs` dispatches Home Assistant's `haptic` window event (light, medium, failure) for presses in the card and in the full-screen page's pop-ups; the full-screen page forwards it to the app as `{ haptic }`, or uses `navigator.vibrate`.

- Frontend tests, format check, build, host Python tests, and the native Python tests in the Home Assistant container pass.
- Browser at 440x956, 375x812, 320x640 and 956x440 with iPhone safe areas: Undo covers no button and restores every light; a tap gives one light vibration message, a hold one medium.
- Not checked: vibrations on a real phone, in the app or in Home Assistant's companion app, and HACS download of this version.

# 0.64.0 — devices work over the app's picture while the room loads, 2026-12-24

Released as 0.64.0, based on 0.63.0. Together with the app's picture and camera, the card stores where the scene places every control, extra entity and room button, and which are covered (`shared/last-layout.mjs`, `three-d-rooms:last-layout:` in local storage, valid for one screen size). When the app has a picture (`window.threeDRoomsPicture`, set by build 16 or newer) and that layout fits, `_goLive` builds the real icons as soon as the models and states are known; `_scene` then answers from the layout instead of the 3D view. The card emits `three-d-rooms-settled` with `live`, the page turns see-through and tells the app `{ live: true }`, and the app moves its picture behind the page. Floors, rooms, floor plan and the home button wait for the 3D view (`_whenReady`).

- Frontend tests, format check, build, host Python tests, and the native Python tests in the Home Assistant container pass.
- Browser with the processor slowed 4 times: icons live after about 0.25 s, room shown after about 1.9 s; a tap in between switched the light; all 13 icons were exactly where the live room puts them.
- iPhone 17 Pro simulator (iOS 26.5) with the code of app build 16: tapping a light, holding one for its controls, and the locked app blocking taps. App build 15 with this version loads as before.
- Not checked: a real iPhone or iPad, landscape, and HACS download of this version.

# 0.63.0 — the iOS app's room opens as it was left, 2026-12-24

Released as 0.63.0, based on 0.62.1. In the iOS app only (`keep-camera`, set when the app's message handler exists), the card stores the camera under `three-d-rooms:last-camera:` in local storage, always together with a `picture` or `complete` message, so the app's picture and the opening camera belong together. The next load frames the room with it, before a framing saved with Adjust view. Choosing a floor or a room, the floor plan, Adjust view and the home button drop it. A picture is asked for 0.6 s after the camera stops moving (at least 2 s after the previous one). Portrait full-screen pages show the thumbnail with `object-fit: contain`.

- Frontend tests, format check, build, host Python tests, and the native Python tests in the Home Assistant container pass.
- iPhone 17 Pro Max simulator (iOS 27.2) with the code of app build 15: turning the room saved a new picture, and after closing the app the room opened at the same angle as that picture; the home button brought back the view's framing and its picture. Storing and restoring the camera 50 times does not move it.
- Not checked: a real iPhone or iPad, landscape, and HACS download of this version.

# 0.62.1 — graphics that stopped, and pictures for the app, 2026-12-24

Released as 0.62.1, based on 0.62.0. After `webglcontextrestored` the card clears the decoded assets and loads the room again (at most once in 30 s), because image bitmaps decoded by the graphics process are lost with it. The card emits `three-d-rooms-settled` with `loading` (each load, and lost graphics; `failed` when they stay away for 6 s) and `picture` (`fill-page` only: the opening view is shown, nothing is open over it and something was drawn; at most every 8 s). The page forwards both as objects, since app builds 11 to 13 read any other string as a failure.

- Frontend tests, format check, build, host Python tests, and the native Python tests in the Home Assistant container pass.
- iPhone 17 Pro Max simulator (iOS 27.2), app build 14: ending the graphics process or the web page while the app is away or as it returns shows the room's picture with the loading bar, then the complete room. The picture follows lights turned off and on.
- Not checked: a real iPhone or iPad, and HACS download of this version.

# 0.62.0 — room first, shadows after, 2026-12-24

Released as 0.62.0, based on 0.61.0. With `shadowsAfter` (set by the card for `fill-page` only) `SceneView` opens with `castShadow` off on the lights the shadow budget chose; `addShadows()` then compiles the shadowed shader variants in the background, lowers the shadow limit if they do not link, and fades the shadows in through `light.shadow.intensity`. `uploadTextures` sends each shown room's textures to the GPU as it decodes. The card emits `three-d-rooms-settled` with `complete` when the shadows are in; the page forwards it as `{ complete: true }`. `releaseDecoders` ends the KTX2 workers after a full-screen load; the next load starts new ones.

- Frontend tests, format check, build, host Python tests, and the native Python tests in the Home Assistant container pass.
- iPhone 17 Pro simulator (iOS 26.5, Mac graphics), five-room house kept on the device, 6 runs each, time from launch until the live room is drawn on screen: 3.1 to 3.4 s before, 2.9 s after. Shadows are complete about 1 s later. The benchmark copies decoded textures to ASTC, as a phone does; the simulator otherwise uploads them uncompressed. This counts to the drawn frame, so it is not comparable with the 3.6 s noted for 0.61.0.
- Web page memory in the simulator after loading: 470 MB before releasing the decoders, about 430 MB after.
- Changing floors while shadows are being added, reloading the model, and the dashboard card work without errors in a browser.
- Not checked: a real iPhone or iPad, and HACS download of this version.

# 0.61.0 — faster opening on the full-screen page and iOS app, 2026-12-24

Released as 0.61.0, based on 0.60.0. `SceneView.loadLayers` decodes rooms in parallel and compiles only the opening floor (`show`); `holdFirstFrame`/`showFirstFrame()` draw once, after states and daylight are set; `compileShown` waits for every program and runs its first-use check before the frame (a synchronous GL query mid-frame waits for all queued draws). `standalone.js` sends its startup requests together (`prefetchWS`, keyed by `shared/ws-requests.mjs`). The card emits `three-d-rooms-progress` (0 to 1) and `three-d-rooms-settled`; the page forwards them to the app's `room` message handler, and `data-room-signal` tells the app that it does. Static scripts are served with cache headers; `index.html` and `basis/` are not.

- 423 frontend tests, format check, build, host Python tests, and the native Python tests in the Home Assistant container pass.
- iPhone 17 Pro simulator (iOS 26.5, Mac graphics), five-room house kept on the device, expired access token, time from launch until the live room is shown: about 4.8 s before, 3.6 s after; with an 80 ms round trip 5.8 s before, 3.9 s after. The changed app shows the room's last picture at about 1.5 s.
- The simulator's WebKit graphics process crashed while uploading ETC2 textures; the app hides that format in simulator builds only. No new crash reports since.
- The extracted 0.61.0 integration ZIP runs in the local Home Assistant (`.local/artifact-0610`): native tests, a real dashboard card (first load and reload), the manager and the full-screen page open without errors, and the whole-house card looks the same as with 0.60.0's frontend.
- Not checked: a real iPhone or iPad, and HACS download of this version.

# 0.60.0 — value display for extra entities, 2026-12-08

Released as 0.60.0, based on 0.59.0. Checks: frontend tests (`npm test`), Prettier, host Python tests (native ones skipped on the host), and a native Home Assistant browser check in the local singleton with a test view: chip and value pills, rules (colour and text), attribute/decimals/unit, the preview matching the marker, the edit ring and panels clear of the pill, one icon's tools open at a time. Extra-entity settings gain `display` (`icon`/`chip`/`value`), `show_name`, `attribute`, `precision`, `unit` and `rules` (validated in `models.py`, formatted by `customEntityValue`/`customEntityRule` in `shared/custom-entities.mjs`, drawn by `dashboard/card.js`). Editor controls in `web/form-controls.js` (`segmentSelect`, `swatchSelect`, `enhanceControls`) keep native selects hidden underneath. `ringPoints` (`web/entity-markers-editor.js`) lays the edit ring around a pill's outline. Not checked: the iOS app.

# 0.59.0 — the robot follows its current room, 2026-11-22

Released as 0.59.0, based on 0.58.1. Checks: 414 frontend tests, host Python tests (native ones skipped on the host), and a native Home Assistant 2026.11.0 browser check with a test current-room sensor on the house card (route to the reported room, no jumps, "unknown" keeps the room, docking). Not checked live: hiding while away and the vacuum's own room-to-area mapping (unit tests only; the demo vacuum reports no rooms). Per-room `deviceRooms` (`validate_device_rooms`, `set_device_room`, websocket operation `device-room` in `api.py`, kept on restart and replace like `deviceMaps`), served as control `currentRoom`. A Current room section on the manager's vacuum device card (`web/main.js`); "Add all from this vacuum and its dock" connects a `sensor.*current_room`. `currentRoomName`, `currentRoomArea` and `vacuumRoomFor` (`shared/vacuum.mjs`) turn the sensor's room name into a 3D room through the vacuum's `last_seen_segments` and `area_mapping`, area names/aliases, then room titles. The card (`_syncVacuumRooms`, `_vacuumRegistry`) calls `setVacuumRooms` when the room or the vacuum's activity changes, so the robot plans and drives its route; `setVacuumAway` hides the robot while it cleans a room the view does not show (`vacuum-visual.mjs` `setAway`).

# 0.58.1 — extra entities count in the at-a-glance bar, 2026-11-19

Released as 0.58.1, based on 0.58.0. `houseSummary(model, states, extras)` (`shared/house-summary.mjs`) also reads the view's extra entities (`markers._entities`, filtered by `customEntityShown` in the card's `_summaryExtras`) as controls with id `entity:<entity_id>`, skipping entities already bound to a house device and ones without a state; extra covers and binary sensors count as openings only by device class (`garage_door` added). A chip about one extra entity opens Home Assistant's more-info (`_moreInfo`).

- All frontend tests (new: extra entities in `house-summary`) and host Python tests pass with native-only skips. Format check and build pass; hassfest reports 0 invalid integrations.
- Shared local Home Assistant (Core 2026.11.0) runs this build; the release ZIP loads.
- Not checked: the bar on screen with the garage open (the browser pane was signed out), the iOS app, and HACS download of this version.

# 0.58.0 — Adjust view, saved on this device, 2026-11-18

Released as 0.58.0, based on 0.57.1. New `shared/device-camera.mjs` (`deviceCameraKey`, `readDeviceCamera`, `writeDeviceCamera`; keys `three-d-rooms:device-camera:<card>:<view[:room]>:<3d|plan>:<portrait|landscape>` in local storage). `SceneView.fitFloor` (`web/scene.js`) asks `options.deviceCamera(model, aspect, plan)` first and restores it with `restoreCameraView`; the card passes it (`_deviceCameraKey`). The ⋯ menu's Adjust view (`_startAdjust`, `_endAdjust`, `:host([adjusting])`) frees the camera, hides icons and toolbars, and saves `captureView().camera`; Escape cancels; Use the view's framing forgets it.

- All frontend tests (new: `device-camera`, Adjust view card flow) and host Python tests pass with native-only skips. Format check and build pass; hassfest reports 0 invalid integrations.
- Shared local Home Assistant (Core 2026.11.0), full-screen page at 390 px: ⋯ → Adjust view, turned/zoomed/moved the house, Save showed "View saved on this device"; after a reload the camera came back to the same position and zoom; the First floor kept its own framing; no page errors. The test framing was removed. The release ZIP loads.
- Not checked: real touch gestures in the iOS app or on a phone, Safari, and HACS download of this version.

# 0.57.1 — the at-a-glance bar clears the iPhone notch, 2026-11-18

Released as 0.57.1, based on 0.57.0. On the full-screen page (and the iOS app) the bar gets the same `env(safe-area-inset-top)` margin as the other top controls (`dashboard/layout.js`); `_placeSummary` drops that margin when it moves the bar below the buttons, since their bottom already includes it.

- All frontend tests and host Python tests pass with native-only skips. Format check and build pass; hassfest reports 0 invalid integrations.
- Shared local Home Assistant (Core 2026.11.0), full-screen page at 430 and 390 px with the safe-area inset replaced by 59 px: the bar sits 8 px below the Lights/Shades buttons. The release ZIP loads.
- Not checked: the iOS app itself, a real iPhone.

# 0.57.0 — the house no longer disappears, at-a-glance bar, spread-out icons, 2026-11-18

Released as 0.57.0, based on 0.56.0. Missing walls: after `prepareHouseView` (the card warming other views) a light could be left casting a shadow without a shadow map; with `shadowMap.autoUpdate` off, camera-only renders then sampled it and the GPU rejected every lit draw ("Mismatch between texture format and sampler type"). `SceneView.shadowsReady()` (`web/scene.js`) now forces a shadow pass whenever a shown caster has no map. `applyShadowBudget` (`shared/shadow-budget.mjs`) also keeps shadow lights within `MAX_VARYING_VECTORS` (12 reserved plus one per texture map), and `prepareAsset`/`prepareHouseView` lower the limit if a shown material still fails to link (`hasBrokenShaders`, `lowerShadowLimit`). New `shared/house-summary.mjs` (`houseSummary`) for the card's at-a-glance bar (`_syncSummary`, `_placeSummary`; `summary: false`), `shared/spread-icons.mjs` (`spreadIcons`) for `_spreadIcons` with dot-and-line leaders (`spread_icons: false`), `dashboard/hold-hint.mjs` (hold ring, three-time tip). Room buttons lose their long press. `createEntityIconSource` (`shared/ha-icons.mjs`) asks `frontend/get_icons` per integration with a 4 s limit: the all-integrations request could hang, leaving full-screen icons on their "i" placeholder.

- All frontend tests (new: `spread-icons`, `house-summary`, `hold-hint`, varying budget, per-integration icon tables) and host Python tests pass with native-only skips. Format check and build pass; hassfest reports 0 invalid integrations.
- Shared local Home Assistant (Core 2026.11.0), headless Chrome on Metal: before the fix the whole-house page showed only windows and icons with one shadow light missing its map and GL_INVALID_OPERATION errors; after it, 0 missing maps, no GL errors, the house draws. On SwiftShader the 0.56.0 build (26 shadow lights) drew nothing; 17 drew, 19 did not. Full-screen page at 1440 and 390 px and the `rooms-check` dashboard at 390 px: bar shows (below the top buttons on phones), 3–6 icons moved apart with leaders, no page errors. The release ZIP loads.
- Not checked: a real phone or tablet, Safari, tapping the bar's chips by hand, the hold ring by touch, room labels overlapping each other (not spread), and HACS download of this version.

# 0.56.0 — swipe to close on every dialog, Home Assistant's state words, 2026-11-18

Released as 0.56.0, based on 0.55.0. Swipe-to-dismiss moved into `dashboard/sheet-drag.mjs` (`enableSheetDrag`, `sheetGrab`, `focusSheet`, `SHEET_DRAG_CSS`), used by the device dialog, its nested code keypad sheet and the desk dialog (`_deskDialog` in `dashboard/card.js`, `DESK_HTML`). State words follow Home Assistant: `hass.formatEntityState` inside Home Assistant; on the full-screen page `shared/ha-state-text.mjs` (`createStateTextSource` over `frontend/get_translations`, `pickStateText`, `pageLanguage`) gives the standalone `hass` the same function (`dashboard/standalone-hass.mjs`, `dashboard/standalone.js`). Used for the dialog's header, big state and extra-entity rows (non-numeric states).

- All frontend tests (new: `test/ha-state-text.test.mjs`) and host Python tests pass with native-only skips. Format check and build pass; hassfest reports 0 invalid integrations.
- Shared local Home Assistant (Core 2026.11.0), full-screen page at 375×812 with CDP touch input: desk, vacuum and light dialogs sprang back after a 60 px pull and closed after 320 px; no focus ring on open. A stand-in `binary_sensor` with device class door read "Closed" and then "Open" in the header and big state. The release ZIP loads.
- Not checked: the user's IKEA door sensor, a language other than English, the lock keypad sheet's swipe, a real phone, Safari, and HACS download of this version.

# 0.55.0 — the robot's icon shows when its dock is busy, 2026-11-18

Released as 0.55.0, based on 0.54.0. `vacuumActivity` (`shared/vacuum.mjs`) picks a robot's extra on/off controls that are on (not configuration or diagnostic; categories from `hass.entities` or, on the full-screen page, `list_for_display`), used by the dialog's pills and the card's `_vacuumActivity` (`dashboard/card.js`): a pulsing ring, a badge with one icon per running control (`entityRowIcon`, moved to `shared/custom-entities.mjs` and shared with the dialog rows) and, with a hover-capable pointer only, a card listing them.

- All frontend tests (new: `vacuumActivity`) and host Python tests pass with native-only skips. Format check and build pass; hassfest reports 0 invalid integrations.
- Shared local Home Assistant (Core 2026.11.0), full-screen page with three stand-in dock switches: badge and ring with one, two and three running, the badge grows to the right; hover card lists them; the dialog's pills show the same icons; the release ZIP loads.
- Not checked: the user's Roborock dock switches and their integration icons, a dashboard card inside Home Assistant, a real phone, Safari, and HACS download of this version.

# 0.54.0 — vacuum activity pills, Home Assistant's dialog menu, hassfest fix, 2026-11-18

Released as 0.54.0, based on 0.53.0. The vacuum dialog shows a pill under its status for each extra Controls entity that is on (`syncActive` in `dashboard/more-info.mjs`). 3D Rooms' own dialogs get Home Assistant's settings button and ⋮ menu for admins (Add to…, Device info, Related, Details; `openHaView` from `_vacuumDialog` in `dashboard/card.js`, else `/config/entities?more-info-entity-id=…&more-info-view=…` in a new tab). `manifest.json` lists `lovelace` in `after_dependencies`, which hassfest required since 0.53.0's Repairs check.

- All frontend tests and host Python tests pass with native-only skips. Format check and build pass. hassfest (`ghcr.io/home-assistant/hassfest`, run locally under amd64 emulation): 0 invalid integrations, the existing CONFIG_SCHEMA warning only.
- Shared local Home Assistant (Core 2026.11.0): pills shown for two stand-in dock switches at 375 px, side by side; in a dashboard, Related opened Home Assistant's dialog on its Related view for the vacuum and Device info navigated to its device page; on the full-screen page the menu works for the vacuum and a light, opening Device info and Related as Home Assistant URLs; `more-info-entity-id`/`more-info-view` links open Home Assistant's dialog on that view.
- Not checked: the user's Roborock dock switches, the iPhone home-screen app opening a new tab, Safari, and HACS download of this version.

# 0.53.0 — old card resources, tap safety, swipe to close, 2026-11-17

Released as 0.53.0, based on 0.52.0. Repairs reports dashboard resources that load an old 3D Rooms card (`stale_card_resources` in `health.py`; issue `old_card_resource` with a fix flow that removes them, or `old_card_resource_yaml`, in `repairs.py`). The card toggles only lights on a tap; every other device opens its dialog (`_toggle` in `dashboard/card.js`), and warns in the console when an older card registered first. The dialog follows a downward drag on phones and closes on a long or quick pull (`dashboard/more-info.mjs`).

- All frontend tests (new: a tap on a non-light opens it) and host Python tests (new: `test_old_card.py`) pass with native-only skips. Format check and build pass.
- Shared local Home Assistant (Core 2026.11.0): a test `/hacsfiles/ha-3d-rooms/ha-3d-rooms.js` resource raised the Repairs issue; Submit removed it and the issue cleared. At 375×812 the dialog sprang back after a 60 px pull and closed after a 320 px pull; it opens without a focus ring on the close button.
- Not checked: the user's production dashboard resource, a resource kept in YAML, a real phone, Safari, and HACS download of this version.

# 0.52.0 — Home Assistant's default icons on the full-screen page, 2026-11-17

Released as 0.52.0, based on 0.51.0. The full-screen page's `ha-state-icon` (`dashboard/standalone-icons.mjs`) now resolves an unchosen icon with `shared/ha-icons.mjs`, a port of Home Assistant frontend 20261028.4's icon order using its `frontend/get_icons` tables and the entity registry's platform, translation key and icon (`dashboard/standalone.js`).

- All frontend tests (new: `test/ha-icons.test.mjs`, the icon order, ranges, fallbacks and table loading) and host Python tests pass with native-only skips. Format check and build pass.
- Shared local Home Assistant (Core 2026.11.0): for 15 entities across 12 domains (lights on and off, lock, window and garage covers, vacuum, sun, select, time, timestamp sensor, fan, climate, switch, number, button) the full-screen page resolves exactly the icon Home Assistant's own `ha-state-icon` shows; full-screen device markers left on Default show those icons. The release ZIP loads.
- Not checked: the user's production shades and Roborock, Safari, a real phone, and HACS download of this version.

# 0.51.0 — the robot vacuum's map, 2026-11-17

Released as 0.51.0, based on 0.50.0. A robot vacuum's map picture: per-room `deviceMaps` (`validate_device_maps`, `set_device_map`, websocket operation `device-map` in `api.py`), served as control `map`; a Map section on the manager's vacuum device card (`web/main.js`), where "Add all from this vacuum and its dock" now connects an `image` entity; a Map button and view in the vacuum dialog (`dashboard/more-info.mjs`), refreshed when the image entity's state changes.

- All frontend tests (new: image entity rows) and host Python tests (new: map storage, restart and replacement) pass with native-only skips. Format check and build pass.
- Shared local Home Assistant (Core 2026.11.0): the release ZIP loads; the dialog's Map button opens the picture and reloads it when the entity's state changes (checked with an in-page stand-in image, as the test instance has no `image` entity).
- Not checked: connecting a real Roborock map in the manager, a real map in the dialog, Safari, a real phone, and HACS download of this version.

# 0.50.0 — a robot vacuum's own dialog and entities, 2026-11-17

Released as 0.50.0, based on 0.49.0. A robot vacuum lists extra entities (per-room `deviceEntities`, operations `device-entities` and `device-entity-suggestions` in `api.py`, served as control `entities`), edited on its device card in the manager (`web/main.js`), and a tap on the robot opens 3D Rooms' own vacuum dialog with those entities as grouped, folded rows (`dashboard/card.js` `_vacuumDialog`; `entityRow`/`entityRowCall` in `dashboard/more-info-model.mjs`, rows in `dashboard/more-info.mjs`). Also: `ModelStore.open()` now re-reads `markerDefaults` and `groupIcons` (they were dropped on every start), and full-screen-page device markers keep their glyph when a state's icon is Default (`markerGlyph` in `dashboard/card.js`).

- All frontend tests (new: entity rows and their service calls, durations) and host Python tests (new: `test_device_entities.py`, including room settings surviving a restart and replacement keeping the list) pass with native-only skips; native tests pass inside Home Assistant Core 2026.11.0. Format check and build pass.
- Shared local Home Assistant (Core 2026.11.0): entities added, reordered and removed in the manager (including a list changed from elsewhere meanwhile); the device suggestions operation runs against the registries (the demo vacuum's device has no other entities); the dialog opens from the card on the full-screen page with rows for switch, select, number, time, button, sensor, light, sun, fan and climate, folded by default; a select change reached Home Assistant and was set back; a light marker with a custom icon for one state only keeps its glyph in the other.
- Not checked: "Add all from this vacuum and its dock" against a real Roborock and its dock device, the dialog inside a regular Lovelace dashboard, Safari, a real phone, and HACS download of this version.

# 0.49.0 — robot vacuums and a Floor plan button, 2026-11-17

Released as 0.49.0, based on 0.48.1. Two features: the robot-vacuum work (new `vacuum` control type in `models.py`/`api.py`/`house.py`, `shared/vacuum.mjs`, `shared/vacuum-visual.mjs`, `dashboard/vacuum-art.mjs`, vacuum dialog in `dashboard/more-info*.mjs`, spec in `docs/robot-vacuum.md`) and the card's Floor plan button (`dashboard/card.js`, `dashboard/editor.js`, saved-view `floorPlan` in `shared/component.mjs`, `shared/saved-view.mjs`, `models.py`, new card operation `view-floor-plan` in `api.py`).

- All frontend tests (new: vacuum, floor plan toggle, saved-view floor plan, editor option) and host Python tests (new: `test_vacuum.py`, floor plan storage) pass with native-only skips; all native tests pass inside Home Assistant Core 2026.11.0, including a non-admin user switching a saved view's floor plan. Format check and build pass.
- Shared local Home Assistant (Core 2026.11.0), robot vacuum: the Corridor's vacuum (mapped to the demo vacuum) drove out, cleaned through the doorway, returned and docked; clean by area drove it to a linked room; the full-screen page's vacuum dialog follows Home Assistant's.
- Shared local Home Assistant, Floor plan button: on a whole-house dashboard card and on the full-screen page (desktop and phone width) the plan keeps the 3D orientation, follows floor switching, and turning it off restores the saved camera exactly. The choice is saved on the view: it survives a reload, and a change made elsewhere is followed live, all without reloading the model.
- Not checked: Safari, a real phone, a real robot vacuum, and HACS download of this version.

# 0.48.1 — room fronts back, grouping only when asked, room detail per view, 2026-11-16

Released as 0.48.1, based on 0.48.0. Reverts the 0.48.0 wall cutaway and two-sided walls (`web/scene.js`) and the automatic phone grouping (`dashboard/card.js`). Adds an optional saved-view `quality` (`high`/`low`; validated in `shared/component.mjs` and `models.py`, resolved in `shared/saved-view.mjs`, Room detail in the view editor) and a `?quality=` override on the full-screen page (`dashboard/standalone.js`) for the iOS app.

- All frontend tests (new: view quality) and host Python tests (new: quality validation) pass with native-only skips; format check and build pass.
- Shared local Home Assistant (Core 2026.11.0): room fronts and windows draw again; the Living room no longer groups at phone width; the full-screen page at 375×812 renders at pixel ratio 2 with `?quality=high` and 1.5 without.
- Not checked: the Room detail field in the view editor by hand (saving is covered by tests), Safari, a real phone.

# 0.48.0 — audit fixes, calmer dashboard controls and one-step Add to dashboard, 2026-11-16

Released as 0.48.0, based on 0.47.1 (plus the README link on main). Frontend only. Card: `dashboard/card.js` (theme-coloured pop-ups, phone grouping, panels during download, undo, labelled controls, More menu, panel changes), `dashboard/panel.js` (Home Assistant light/dark mode, dashboard bridge), `dashboard/transport.mjs`; the card is split so the 3D engine (`three-d-rooms-scene-*.js`) loads only when a card shows a room (`vite.card.config.mjs`, `tools/build-card.mjs`; `dist/ha-3d-rooms.js` stays one file). Shared: `room-lights.mjs` (undo), `dashboard-cards.mjs` (new), `scene-sessions.mjs` (new), `view-cube.mjs`, `house-presentation.mjs`, `daylight.mjs`. Scene: wall cutaway by inner normal, two-sided walls, daylight sky panels follow their windows, floor framing with a toolbar inset, icons limited to the shown floor. Manager: header, Room settings groups, wording, rooms list, library, phone editor, room filter, wheel behaviour, editor tidy-ups.

- All frontend tests (new: undo, dashboard cards, cube keyboard, wall cutaway, marker grouping, theme bridge) and the format check and build pass; host Python tests pass with native-only skips. No backend change.
- Shared local Home Assistant (Core 2026.11.0) with this package staged, checked in the browser pane at 375, 480 and 1440 px, light and dark: card pop-ups follow a light theme; the sidebar follows HA's dark mode; Lights panel opens and switches during a fresh download; Undo restored the Office and Hallway lights; floors fill the card; unconnected devices are hidden; the house overview has no floating window panels; the editor room filter (36 → 3 icons), focus, hidden cube and wheel hint; Add to dashboard lists the dashboards and views.
- Not checked: pressing Add card (it saves a dashboard), Safari, a real phone, and the phone-width editor and library after the last round.

# 0.47.1 — reset changes and an in-place save bar, 2026-11-13

Released as 0.47.1, based on 0.47.0. Frontend only: `web/dashboard-editor.js` (reset with confirmation, in-place reload, preview only when saved), `web/index.html` (reset buttons), `web/views-workspace.css` (save bar states; the page-wide banner and its page padding removed).

- All frontend tests (two new reset tests), the format check and the build pass; host Python tests pass with native-only skips.
- Shared local Home Assistant (Core 2026.11.0) with this package staged: on a saved view, edits showed Reset changes and hid Preview; Reset asked first; Cancel kept the edits; Yes, reset restored name, title switch and the exact camera (screenshots before and after match, canvas 1544×1452 throughout) without saving. In saved, unsaved and confirm states the save bar kept the same position and 94 px height and the 3D view did not move; at 375×812 the bar keeps 94 px with no horizontal scroll.
- Not checked: the light theme and Safari.

# 0.47.0 — camera pop-up, view card actions and editor skeleton, 2026-11-13

Released as 0.47.0, based on 0.46.0. Frontend only: `dashboard/more-info*.mjs` (camera layout, stream cleanup), `web/components.js` and `web/views-workspace.css` (card actions, menu, skeleton), `web/index.html` (skeleton markup and an early opening flag).

- All frontend tests (including a new camera test), the format check and the build pass; host Python tests pass with native-only skips.
- Shared local Home Assistant (Core 2026.11.0) with this package staged:
  - Camera pop-up on the full-screen page with the demo cameras: the MJPEG picture streams in the wide dialog (desktop) and bottom sheet (375×812, no horizontal scroll); a stream-capable camera without a stream source falls back to MJPEG; only Reconnect and Full screen show for MJPEG; closing clears the stream.
  - View cards: menu opens above the row and closes on choice, outside click and Escape; clicking a picture opened that view's editor; one card per row at 375 px.
  - Reloading an editor link showed the skeleton from the start and the editor at about 1.3 s, never the view list; an unknown view link shows the list with "This saved view could not be found."; the plain list shows without the skeleton.
- Not checked: the HLS path with a real streaming camera (needs Safari/iPad/iPhone), real cameras, the light theme and Safari layout.

# 0.46.0 — non-admin viewing, diagnostics, Repairs, actions and a smaller download, 2026-11-13

Released as 0.46.0, based on 0.45.1. Backend: `api.py` (operation split, `three_d_rooms/subscribe`), new `health.py`, `diagnostics.py`, `repairs.py`, `services.py`, `services.yaml`, store helpers in `models.py`, translations. Frontend: `shared/ha-mdi.mjs`, `web/icon-catalog.js`, `dashboard/standalone-icons.mjs`, `dashboard/updates.mjs`, admin gates removed in `dashboard/transport.mjs`, `dashboard/standalone.js` and `shared/scene-download.mjs`, compressed Basis encoder (`tools/basis-encoder.mjs`, Vite plugin in `tools/ktx2-transcoder-plugin.mjs`).

- All frontend tests, the format check and the build pass; host Python tests pass (including new `test_health.py`) with native-only skips; all native tests pass inside Home Assistant Core 2026.11.0, including a new permission-split test.
- Shared local Home Assistant with this package staged:
  - Diagnostics download: 5 rooms, 1 house, 2 views, storage size and per-room optimization state; no names or entity IDs.
  - Repairs: a temporary switch bound to an unbound room device and a temporary helper added to a saved view were removed; both issues appeared with the right room and view names, both fix flows succeeded and the issues cleared. The view was restored byte-for-byte and HA restarted to bring the demo switch back.
  - `export_room` wrote a valid ZIP (manifest, bindings, house placement, scene) and returned its path; unknown rooms and unsafe file names were refused; `reload` succeeded. The test export was deleted.
  - A temporary non-administrator user: room list and views readable, every edit refused, update subscription delivered events (the custom event subscription is refused by HA, as expected), scene download 200, export and upload 403, no login 401. The full-screen page loaded all five rooms with markers, floor buttons and the day/night switch. The user was deleted afterwards.
  - Icons: the manager's picker found and drew all "printer 3d" results from HA's `/static/mdi/` (list, metadata and two chunks); the full-screen page drew its chosen icons from HA's files.
  - Optimizer: ran in the manager page on the smallest room with a stand-in upload (nothing saved); the 1.2 MB compressed encoder was fetched once and both copies came out with all textures in KTX2.
- Not checked: Ruff (not installed), a regular dashboard card drawing rooms as a non-administrator (the only visible test card points at a replaced room id), real phones or wall tablets, Safari, and the HACS download itself.

# 0.45.1 — view editor sidebar polish, 2026-11-13

Released as 0.45.1, based on 0.45.0. Styling of the manager's view editor sidebar only (`rooms-app/web/views-workspace.css`, row icons in `web/index.html`, the Extra entities intro text in `web/entity-markers-editor.js`); element IDs and editor behaviour are unchanged.

- All frontend tests, the format check and the build pass; host Python tests pass with native-only skips.
- Checked in the shared local Home Assistant (Core 2026.11.0) in the real manager page, dark theme, at 1440×900 and 375×812: section cards, uniform 40px fields and dropdowns, icon rows, the saved-state Preview / Use in dashboard row, no horizontal scroll at phone width. The unsaved-changes banner still appears on a change and clears when undone. The Extra entities search icon is centred on the field; three entities were added temporarily to check the list and the results dropdown, then discarded without saving.
- Not checked: the light theme and Safari.

# 0.45.0 — alarm panels on the full-screen page, 2026-11-13

Released as 0.45.0, based on 0.44.0. Changes only the full-screen page's pop-up (`rooms-app/dashboard/more-info.mjs`, `more-info-model.mjs`, `more-info-icons.mjs`) and its bundle `three-d-rooms-standalone.js`.

- New unit test for alarm modes by `supported_features`, code rules (`code_format`, `code_arm_required`), the arming target (`next_state`/`arm_mode`) and the service calls; all frontend tests, the format check and the build pass; host Python tests pass with native-only skips.
- The pop-up was checked in a local page against a simulated Alarmo entity (Home + Away, numeric code required for arming): dark and light themes, desktop and 375×812 (both sheets as bottom sheets); a wrong code shows the error and clears the field, the right one calls `alarm_control_panel.alarm_arm_away` with the code, closes the keypad and shows Arming with Away highlighted.
- The package was staged in the shared local Home Assistant (Core 2026.11.0); the full-screen page serves the new bundle. Not checked: a real Alarmo install, and tapping the alarm on the native page (the local demo only has `alarm_control_panel.security`, which no saved view shows).

# 0.44.0 — view editor sidebar and unsaved-changes banner, 2026-11-13

Released as 0.44.0, based on 0.43.1. Markup and CSS only (`rooms-app/web/index.html`, `web/views-workspace.css`, removed overrides in `web/style.css`, one note string in `web/main.js`); all element IDs kept, so the editor logic and stored views are unchanged.

- 348 frontend tests, the format check and the build pass; 99 host Python tests pass with 17 native-only skips.
- Checked in the shared local Home Assistant (Core 2026.11.0) with this package staged, in the real manager page (`/three_d_rooms`, saved view "My house overview"): at 1440×900 and 375×812 the sidebar shows the Details, What to show, Camera and On the card sections, the fold-outs open and close, and the page has no horizontal scroll. Turning "Show the name on the card" on makes the save bar a fixed accent banner across the whole manager page (0 to the frame's full width) with Preview and Save view, and on a phone Save view takes its own full-width row; turning it back returns "Saved view", the bar goes back into the sidebar with Use in dashboard, Save view is hidden and the page padding is removed. Back to views closes the editor. Nothing was saved.
- Not checked: Safari/iOS rendering of the banner (it relies on CSS `:has`, supported by current Safari, Chrome and Firefox), and the light theme beyond reading the token values.

# 0.43.1 — fix "Load failed" when reopening the home-screen app, 2026-11-13

Released as 0.43.1, based on 0.43.0. Reported on an iPhone home-screen app: the first open worked, a reopened app showed "Load failed" and Retry failed the same way until Reload model was used. Cause: 0.43.0 stored rooms as Blobs in IndexedDB, and Safari can return a stored Blob whose data is gone after the app restarts.

- Rooms are now stored as raw bytes (`data`, `size`, `type`) and read back into a fresh in-memory Blob; Blob entries from 0.43.0, wrong-sized entries and unreadable ones are dropped and downloaded once more. A storage read that does not answer within 2 s downloads instead; connections close on `versionchange`. If a room still fails to open from a stored copy, the card downloads all rooms again once by itself before showing an error.
- Frontend: 347 tests pass (new: Blob/damaged entries dropped, stuck store times out, the card's one fresh retry); Prettier and the build pass. Python: the integration tests pass, with the native Home Assistant tests skipped on the host.
- Checked with the extracted 0.43.1 integration ZIP's frontend, served on a side port and mounted on the local Home Assistant origin (`localhost:18123`, which has its own browser storage; the shared instance had another session's preview staged and was not restaged). Five-room house view on the full-screen page: (1) over five Blob entries written by 0.43.0, all were dropped, 5 rooms downloaded and stored as data, and the house opened; (2) the revisit opened with 0 downloads; (3) with one stored room overwritten by same-sized garbage, the parse failed, the card downloaded the rooms again by itself (no Retry), the house opened and all 5 stored copies were valid GLBs again.
- During checks, a first version of the retry never ran (a `return` inside `catch` skipped it); fixed and covered by a test before release.
- iOS Simulator (iPhone 18 Pro, iOS 27.2, Mobile Safari), through a local proxy in front of the same Home Assistant that served either build's frontend: with 0.43.0 the house loaded once and the next load showed "Load failed" with Retry — the reported bug, reproduced. Switched to 0.43.1 over those same stored entries: the house opened. After force-quitting Safari and reopening, it opened from the stored copies with no `scene.glb` requests. The reload menu opened; Reload model downloaded all 5 rooms; after another force-quit and reopen, the house opened again with no downloads.
- Faster first frame: `SceneView.prepareAsset` now awaits `compileAsync` over the shown objects (renders suspended meanwhile; `data-compile-ms`) and the first frame runs the shadow pass with no casters (maps exist, nothing cast; skipping the pass instead left the maps missing and drew nothing, caught in the browser), real shadows on the next frame (`data-shadows-ms`). Five-room house, cold open from stored copies, timings reported by the page through the test proxy: iOS Simulator Safari old 0.43.1-pre build first frame 1,113 / 1,044 ms, shown at 3.7 / 3.4 s; new 725 / 716 ms, shown at 3.1 / 3.1 s (Safari compiles mostly at first draw, so `compileAsync` takes only ~55 ms there). Desktop Chrome: first render 535 ms before; now 116 ms compile (off the main thread) + 205 ms first frame + ~76 ms shadow frame.
- In the Simulator, toolbar buttons (floors, reload) take a first tap as hover and act on the second; this is not new in 0.43.x and was not changed.
- Not tested: a real iPhone, and the home-screen app itself (Simulator checks used Safari).

# 0.43.0 — rooms kept on the device, reload menu, extra entities follow view defaults, 2026-11-13

Released as 0.43.0, based on 0.42.0. Includes the extra-entity defaults change from the "Custom entities on HACS dashboard" session.

- Frontend: 344 tests pass, including new tests for the on-device model store (stored copy used across HA connections, a new revision replacing it, Reload model skipping it with `cache: "reload"`, the size limit and least-recently-opened eviction, a failing or missing store never breaking a load) and for extra entities following the view's device defaults; Prettier and the build pass. Python: the integration tests pass, with the native Home Assistant tests skipped on the host.
- Checked with the extracted 0.43.0 integration ZIP in the local Home Assistant Core (singleton container, built-in browser), on the full-screen page for the five-room house view: with the store empty, the first visit downloaded and stored 5 rooms; on revisit there were 0 `scene.glb` requests. Before packaging, the same build showed the Reload page / Reload model menu next to the button, and Reload model downloaded all 5 rooms again and redrew the house. On the "Extra entities test" view (device defaults: no state label) both extra entities showed no state label.
- Not tested: an iPhone home-screen app (the main target of the stored copies), Reload page (a plain `location.reload()`), the extra-entity "Use view defaults" button in a browser (unit tests only).

# 0.42.0 — extra entities on dashboard views, cover pop-up on the full-screen page, 2026-11-12

Released as 0.42.0, based on 0.41.4.

- Frontend: 338 tests pass, including new tests for extra-entity validation (bounds, icons per state, visibility), tap actions, state text and timestamps, state words, default icons, and the cover pop-up's two-way switch, icons and "seconds ago" text; Prettier and the build pass. Python: the integration tests pass (including new `test_custom_entities.py`), with the native Home Assistant tests skipped on the host.
- Checked in the local Home Assistant Core (singleton container, built-in browser) before the final changes: adding a sensor and a switch to a house view, dragging them, saving through the backend validator and reopening; the device-style tools (icon picker search, hide, two undos back to "Saved view"); the card on the full-screen page showing extra entities at their spots, a switch toggling and a cover opening Home Assistant's dialog; the garage door's two-way switch opening and closing the demo cover by tap anywhere and by dragging, with the knob moving before Home Assistant answered (service call delayed in the page).
- During this work a backend bug stored every extra entity under the id `icon_off` when saving; it was caught by the Python tests before release and fixed. The local test view's ids were checked and are intact.
- Not tested in a browser: separate On/Off icons for extra entities and the remove confirmation (covered by unit tests and code review only); extra entities inside a regular Lovelace dashboard card (only the manager and the full-screen page); a real phone.

# 0.41.4 — full-screen page on iPhone, bigger phone controls, desk pop-up, 2026-11-12

Released as 0.41.4, based on 0.41.3.

- Reproduced the user's bottom band in an iOS 27.2 iPhone 18 Pro Simulator home-screen app (local Home Assistant Core, signed in through the app's own Home Assistant login). With the page's `html,body{height:100%;overflow:hidden}` and a `position:fixed` card, iOS reported a 812 pt viewport on an 874 pt screen and clipped the card; the band showed the page background. With `html,body{overflow:hidden}` kept (so the page cannot scroll or shift under the status bar), no `height:100%`, and an absolutely positioned card, the viewport is 874 pt and the room and controls reach the bottom. Checked after a cold relaunch. An iOS 26.5 Simulator did not show the problem.
- In that Simulator: phone controls measured 44 px; holding a desk and a light marker for 2 s opened their pop-ups with no text selection or callout; the new desk pop-up opened (the local test desk has no entities, so its controls show as unavailable); dragging a light's brightness to the bottom turned the light off in Home Assistant; tapping the room outside the open shades panel closed it, and clicking the Home Assistant sidebar outside a dashboard card closed its lights panel (desktop browser).
- Frontend: 326 tests pass, including new desk slider and light 0% tests; Prettier and the build pass. Python: the integration tests pass, with the native Home Assistant tests skipped on the host.
- Not tested: the user's own iPhone; moving a real desk with the new slider.

# 0.41.3 — full-screen page height on an iPhone home-screen app, 2026-11-12

Released as 0.41.3, based on 0.41.2.

- On a real iPhone home-screen app, 0.41.2 kept the top controls clear of the status bar but left an empty band at the bottom, the height of the status bar: the viewport there is short by the top safe-area inset, including `100vh` and `100dvh`.
- Frontend: 322 tests pass, including new tests for the height correction (short home-screen viewport, correct viewport, browser tab, split view, landscape); Prettier and the build pass. Python: the integration tests pass, with the native Home Assistant tests skipped on the host.
- Checked in the local Home Assistant Core (singleton container, built-in browser at 375×812): the page sets its height to the full 812 px and draws with no console errors; with no safe-area inset in a desktop browser, nothing is corrected.
- Not tested: the real iPhone home-screen app after this change.

# 0.41.2 — full-screen page on an iPhone home-screen app, 2026-11-12

Released as 0.41.2, based on 0.41.1.

- Frontend: 318 tests pass; Prettier and the build pass. Python: the integration tests pass, with the native Home Assistant tests skipped on the host.
- Checked in the local Home Assistant Core (singleton container, built-in browser at 375×812): `/three_d_rooms_view/<id>` serves 0.41.2, the card is marked `fill-page`, fills the full viewport height through the page's CSS instead of the measured viewport, and shows its top and bottom controls with no console errors. Desktop browsers report zero safe-area insets, so the controls sit where they did before.
- Not tested: a real iPhone home-screen app (status bar, Dynamic Island and landscape notch insets), which is the case this release fixes.

# 0.41.1 — one-click access to the full-screen page, 2026-11-12

Released as 0.41.1, based on 0.41.0.

- Frontend: 318 tests pass; Prettier and the build pass. The view-editor test harness now strips multi-line imports.
- Checked in the local Home Assistant Core (singleton container, headless Chrome): the Open full screen button on a Dashboard views card and the Full screen button in the view editor's toolbar (beside Background) each open `/three_d_rooms_view/<id>` in a new tab; the editor button is hidden until the view is saved.
- Not tested: a new, unsaved view's editor on a real phone; the rest is as for 0.41.0.

# 0.41.0 — full-screen view page and live gallery previews, 2026-11-12

Released as 0.41.0, based on v0.40.0.

- Frontend: 318 tests pass (new: the page's `hass` stand-in and login store, the pop-up's entity model and service calls, icon resolution, colour and relative-time helpers, preview-art validation); Prettier and the build pass.
- Python: 94 host tests pass (17 native skips); the 17 native Home Assistant Core tests pass inside the pinned Core 2026.11.0 container, including the new page-view test and the preview-art validator.
- Checked in the local Home Assistant Core (singleton container, headless Chrome with software GL): `/three_d_rooms_view/<id>` redirects a signed-out browser through the Home Assistant login and back, then fills the screen with no Home Assistant chrome; live states update the card; holding a light opens the pop-up without toggling it and its Power button changes the real state; marker icons (curated, other Material icons, a stand-in custom icon set) draw; the AC pop-up shows the arc dial, tiles and icons; cover, lock, switch and fan pop-ups open; the manager's Full-screen page link copies and opens the page; a saved view's gallery preview follows a background change and the night sky. Desktop and phone layouts were screenshotted.
- Not tested: a real phone or wall tablet, the user's own `local:` icon set, covers/locks/climate commands from the pop-up against real devices, heat/cool range (two-handle) thermostats, Safari (its canvas cannot encode WebP, so previews fall back to the baked picture).
- Behaviour: the page is for administrators only and shares the browser's Home Assistant login. Views saved before this release keep their baked preview until saved again.

# 0.40.0 — card backgrounds, 2026-11-11

Released as 0.40.0, based on v0.39.0.

- Frontend: 305 tests pass (new: background presets and validation, the picker's state rules, saved-view storage and resolution, card editor overrides, dashboard preview passing the background); Prettier clean; build succeeds. Python host suite passes (91 tests, 16 native tests skip outside HA), including saved-view background storage and rejection of unsafe image addresses.
- Native: the 16 Home Assistant Core tests pass in the pinned Core 2026.11.0 container with the extracted `3d-rooms-0.40.0-integration.zip` package mounted (35 files, version 0.40.0, no private data). The real manager page loads from that package and the picker opens with Sky selected on the saved view.
- Checked in the local Home Assistant Core (singleton container, Browser pane): the Background button appears in the view editor toolbar only while a view is edited; the picker shows all seven backgrounds behind the view's own house, a large preview for the hovered/selected one, and a Day / Golden hour / Dusk / Night preview; choosing a background repaints the editor live and marks the view as unsaved; Custom image refuses an empty address; dashboard cards read `background`, `background_image` and `background_shadow` (Spotlight, Sky, Blueprint grid, Aurora and Classic rendered, with the soft shadow on and off and in the floor plan view); the card editor shows the view's background; "Preview in dashboard" shows the unsaved background.
- Not tested: a real phone or wall tablet (GPU cost of the transparent canvas and the Aurora animation), a Custom image served from a real `/local/…` file, the Home Assistant theme background on a light theme, saving a view with a background from a clean install, the HACS download flow. Weather effects, HDRI lighting and image upload are not part of this release.
- Behaviour change: cards and saved views without a background now use Spotlight (soft light behind the house) instead of the flat dark fill; choosing Classic restores the old look.

# 0.39.0 — faster room switching, Edit button, compact header and state icons, 2026-11-11

Released as 0.39.0, based on v0.38.0. Combines four parallel sessions' work (room loading, icon editor styling, compact manager header, HA icons with On/Off states) into one release.

- Frontend: 289 tests pass (new: view shader preparation and spinner, Edit button, On/Off marker icons, editor icons matching the card including the AC glyph, fixed-width room navigation); Prettier clean; build succeeds. Python host suite: 90 tests pass (16 native tests skip outside HA).
- Native: the 16 Home Assistant Core tests pass in the pinned Core 2026.11.0 container with the extracted `3d-rooms-0.39.0-integration.zip` package mounted. The real manager page loads from that package with the `?v=0.39.0.<build time>` card URL and no console errors.
- Earlier checks by the individual sessions (local Core, headless browser): cold Living-room open went from a 3 s freeze to about 0.1 s behind the spinner and warm switches took 15–64 ms; the manager page fits the window on Overview and Devices; the card swaps On/Off icons when the entity state flips.
- Not tested: a real phone or touch devices, the Devices-tab room icons in a browser (unit tests only), the new room-navigation widths in the real card (checked in a standalone page with the card's styles), the HACS download flow. Going back from a room to the house still takes about 140–200 ms.
- The four sessions' source was merged on top of v0.38.0 after confirming the diffs applied without conflicts; the shared local HA now runs this release.

# 0.38.0 — room view, room buttons and editor polish, 2026-11-11

Released as 0.38.0, based on v0.37.0.

- Frontend: 273 tests pass, including new tests for room focus, room buttons (modes, size, position, angle, saved with views), double-tap, previous/next room, covered-icon detection, automatic view height and editor tooltips; Prettier clean; build succeeds. Python host suite: 89 tests pass (16 native tests skip outside HA), including room-button and automatic-height validation and house `roomTitles`.
- Native: the 16 Home Assistant Core tests pass in the pinned Core 2026.10.2 container with the extracted release package mounted (the other host tests locate the package by file path and are not run there).
- Native browser checks against the extracted `3d-rooms-0.38.0-integration.zip` package (`.local/room-focus-evidence/`): room buttons open one room and back (button, Escape, floor switch); buttons show only for rooms hidden behind others, with light counts, hover outline, long-press switching (the Living room light switched and restored) and per-room sizes; double-click opens a room; previous/next buttons and arrow keys; a room's saved opening angle; icons under another room are hidden and recomputed after orbiting, none hidden in floor views; day/night switch aligned with the Lights and Shades buttons; narrow cards (390 px) get 34 px buttons while 1200 px cards keep 44 px; dashboard cards show no custom tooltip bubble. View editor (never saved): round sub-buttons, three-state eye, size, up/down and Shift height drag, angle preview leaves the view's camera untouched, Auto/Fixed height fills the free screen height. No page errors.
- Not tested: a real phone or touch long-press, performance of the covered-icon check on a phone GPU, a saved Auto-height view on a real dashboard panel, the HACS download flow.
- Local test data: an Office room button and a saved Auto height in the local "My house overview" view were set by the user during testing; the checks never saved a view.

# 0.37.0 — room grouping, getting started and editing polish, 2026-11-11

Released as 0.37.0, based on v0.36.0.

- Frontend: 240 tests pass, including new tests for icon grouping and the getting-started checklist; Prettier clean; build succeeds. Python host suite passes (16 native tests skip outside HA), including the new room grouping setting.
- Native checks in the pinned HA Core 2026.10.2 container: house card shows no chips by default; turning grouping on for the living room shows "Living room · 22" and tapping it shows the icons in their real places; turned off again afterwards. Card shows the saved view's thumbnail while downloading. View editor save bar stays on screen. Room settings save per changed field; a name save and a floor-box change leave the room's floors unchanged. Getting started shows the house progress. Room icon move followed by Undo leaves no saved icon data. The card loads with `?v=0.37.0.<build time>`.
- Data incident during development: an earlier build of the settings autosave cleared the local test rooms' floors on rename (house floors not linked to HA floors). The floors were restored from a backup and the cause fixed on client and server before release.
- Not tested: a real phone, light theme, the HACS download flow.

# 0.36.0 — room icons, Devices tab and recovery polish, 2026-11-10

Released as 0.36.0, based on v0.35.0.

- Frontend: 236 tests pass, including new tests for download progress, short room names, suggested entity matches and the view editor; Prettier clean; build succeeds. Python host suite: 81 tests pass (16 native tests skip outside HA), including new room-icon tests (save, reset, validation, kept on replacement).
- Native checks in the pinned HA Core 2026.10.2 container, at desktop, 1280 px and phone widths: lost graphics context shows "Reload 3D view" in card and manager and recovers; card download progress per room; short room names in the Lights panel; Devices list beside the pinned model; suggested matches connect a device (then disconnected again); row hover highlights the icon and clicking an icon opens its row; dragging a room icon saves its position, which the house view then uses; icon picker opens in room mode; switching tabs closes and reopens the room icons.
- Not tested: choosing a room icon end to end in the browser (covered by backend tests), a real phone, real GPU context loss (forced with `WEBGL_lose_context`), the HACS download flow.

# 0.35.0 — light effects in the 3D room and a three-icon time-of-day switch, 2026-11-09

Released as 0.35.0, based on v0.34.0.

- Frontend: 227 tests pass, including new tests for every effect's animation, effect runs, the card's service-call handling and the time-of-day switch; Prettier clean; build succeeds. Python host suite passes (native tests skip outside HA); native tests pass inside Core 2026.10.2.
- Light effects, native checks on the house/room cards with a local test light offering the Zigbee effects and a demo light (`.local/room-lights-evidence/connect-effect-light.cjs`, `effects.cjs`): blink dims and returns, okay turns green, channel_change turns orange then dims, breathe fades, stop_effect and effect "none" restore the lamp's plain colour and brightness, rainbow cycles hue while reported; no page errors.
- Time-of-day switch (`daylight-toggle.cjs`), on the extracted artifact: each icon and the arrow keys choose and save their mode, with the highlight on the chosen icon; no page errors. An earlier run on the development build showed unrelated mode changes, consistent with the user's own browser using the same shared instance at the same time.
- Not tested: real Zigbee lights (effect lengths follow the Zigbee specification), a real phone, the HACS download flow.

# 0.34.0 — state colours on markers, 2026-11-09

Released as 0.34.0, based on v0.33.2.

- Frontend: 222 tests pass, including new tests for every device type's state colour and for applying/clearing it on a marker; Prettier clean; build succeeds. Python host suite passes (native tests skip outside HA); native tests pass inside Core 2026.10.2.
- Native check on the extracted artifact (`.local/room-lights-evidence/tones.cjs`, `lock-tone.cjs`) with demo entities on the house card: locked lock green and unlocked red; a light with a colour filled in that colour with a readable icon; the test AC blue while cooling; an open cover purple; off lights, closed covers and unconnected devices neutral; no page errors. Temporary mappings removed and states restored.
- Not checked live: locking/unlocking (orange) and jammed, the other AC modes, and the view editor's markers (unit tests only). Not tested: a real phone, the HACS download flow.

# 0.33.2 — manager page no longer served stale after updates, 2026-11-09

Released as 0.33.2, based on v0.33.1.

- Frontend: 219 tests pass, including a new test for the versioned manager URL; Prettier clean; build succeeds. Python host suite passes (native tests skip outside HA).
- Native check on the extracted artifact in the pinned HA Core 2026.10.2 container (`.local/room-lights-evidence/manager-lock.cjs`): the sidebar frame loads `index.html?…&v=0.33.2`, and the hallway's `lock` control is listed under Locks, separate from its three lights; no page errors.
- Not tested: the user's production browser cache (diagnosed from a screenshot), a real phone, the HACS download flow.

# 0.33.1 — open cards follow room changes made while they load, 2026-11-09

Released as 0.33.1, based on v0.33.0.

- Frontend: 218 tests pass, including new tests that an update arriving mid-load is rechecked once and that loads keep the update subscription; Prettier clean; build succeeds. Python host suite passes (16 native skips); native tests pass inside Core 2026.10.2.
- Native check on the extracted artifact (`.local/room-lights-evidence/live-hide.cjs`): on an already-open house card, three mappings and a hide made back to back show up within about 2 s; unhiding restores the light. The 0.33.0 panel check (`shades.cjs`) passes again. Mappings, visibility and states restored.
- Not tested: a real phone, the HACS download flow.

# 0.33.0 — Lights and Shades panels, 2026-11-09

Released as 0.33.0, based on v0.32.0.

- Frontend: 216 tests pass, including new room-panel tests for lights, shades, hidden devices and the All switch; Prettier clean; build succeeds.
- Python: the host suite passes (16 native tests skip outside HA), including the house-view room name.
- Native browser checks against the staged package in the pinned HA Core 2026.10.2 container (`.local/room-lights-evidence/native.cjs`, `shades.cjs`), with demo entities temporarily mapped and all mappings, visibility and states restored:
  - Buttons sit at the top left; room names come from the backend.
  - Room switch turns a room's mapped lights off; the All switch shows a confirmation, Cancel changes nothing, confirming turns off the visible lights while a hidden light on the same room stays on.
  - Shades panel lists roller shades/shutters per room (not doors/windows/desks); a room switch opens its mapped demo cover.
  - Desktop and phone layouts; no page errors.
- Known limit (fixed in 0.33.1): hiding a device while a dashboard card is already open did not update that card's panel until the card reloaded.
- Not tested: a real phone, physical lights and shades, the HACS download flow.

# 0.32.0 — door locks, per-view device icons and switch toggles, 2026-11-09

Released as 0.32.0, based on v0.31.0. Includes the switch-backed light toggle fix from the parallel `light-switch-toggle` session (its commit 26da379, applied unchanged).

- Frontend: 204 tests pass; Prettier clean; build succeeds. Generated `web/mdi-catalog.json` and `shared/marker-icon-paths.mjs` are excluded from Prettier and come from `npm run icons`. A test checks that only the picker's lazy catalog imports `@mdi/js` and that the suggestion paths match it.
- Python: the host suite passes (16 native tests skip outside HA). All native tests pass inside the pinned HA Core 2026.10.2 container, including the new lock dispatch test. Ruff is not installed on this machine.
- Integration ZIP inspected: version 0.32.0, complete bundled frontend (one lazy `mdi` icon chunk plus the search catalog), notices including Material Design Icons, and no private models, sessions or storage. The extracted artifact matches the source package and runs on the singleton.
- Native browser checks against the extracted artifact, using demo entities with test mappings removed afterwards:
  - Lock: state and thumb-turn follow `lock.front_door`, including changes made outside 3D Rooms; `open` is refused; tapping opens HA's lock dialog.
  - Hinged entrance door: follows its cover; a lock nested in the door keeps its own click target.
  - Outside light: on/off.
  - Per-view icons: saved and validated by the backend; drawn by the card through `ha-state-icon`.
  - Picker: suggestions, full MDI search, and a test `local:` set registered in the page like a custom-icons plugin (listed first, chosen and drawn on the card).
  - Loading: the full icon set downloads only when the picker opens, never at manager startup.
- Not tested: a real phone, physical locks and lights, the user's actual custom icon plugins, and the HACS download flow.

# 0.31.0 — faster on phones and lighter room models, 2026-11-08

Released as 0.31.0, based on v0.30.2.

- 196 frontend tests, formatting and build pass. 71 Python tests pass on the host (15 native skipped) and all 71 pass inside Core 2026.10.2, including the server optimizer on Home Assistant's Pillow 12.3.
- Integration ZIP inspected: structure, version 0.31.0, bundled frontend with the optimizer, KTX2 transcoder and notices, and no private models, sessions or storage. The extracted artifact was staged on the singleton.
- Render profile (phone vs desktop browser emulation): phone gets 1.5× pixel ratio without MSAA and a shadow-pass cap; `quality: high` restores full quality; orbiting renders no shadow passes. Headless timings for the phone-size house: about 27 ms per camera frame, against about 80 ms before.
- Lighter models on the five local test rooms: the server copies were created automatically at startup and the uploads are byte-identical. Browser optimization from the real manager took 4–63 s per room. Whole-house texture memory on a phone went from 266 MB to 86 MB (server copies) to 11.8 MB (KTX2). Phone cards download only phone copies. Living-room card load went from about 4.9 s to about 0.75 s. Side-by-side renders of the upload and the optimized copy differ only by animation and compression noise. A colour-space bug found here (data maps encoded as sRGB) is fixed and covered by a test.
- Not checked: a real phone, the actual HACS download, the user's production HA.

# 0.30.2 — contact sensors for window/door groups, 2026-11-08

Released as 0.30.2, based on v0.30.1. Frontend and backend group validation accept `binary_sensor` for cover groups unless a member is a desk (motion "none"); the group editor lists binary sensors for windows & doors.

183 frontend tests, formatting and build pass; host Python tests pass (15 native skipped on host), including new contact-sensor group cases; native tests pass inside Core 2026.10.2. Integration ZIP inspected and the extracted artifact staged on the singleton: the "Group windows & doors" editor lists demo binary sensors. Dialog closed without saving; no rooms, groups or mappings changed. Not checked on the user's production HA.

# 0.30.1 — binary sensors in the native window/door picker, 2026-11-08

Released as 0.30.1, based on v0.30.0. The native sidebar panel's entity list now includes `binary_sensor`.

183 frontend tests, formatting and build pass; 51 host Python tests pass (15 native skipped on host); native tests pass inside Core 2026.10.2. Integration ZIP inspected (structure, bundled frontend, version 0.30.1, no private models). Extracted artifact staged on the singleton: in the native manager, the Living room "Kitchen window" picker lists demo `binary_sensor` entities alongside covers. No mapping was changed. Not checked on the user's production HA.

# 0.30.0 — house replacement room/device matching, 2026-11-08

Released as 0.30.0, based on v0.29.1.

183 frontend tests, formatting and build pass; 51 host Python tests pass (15 native skipped on host); 15 native tests pass inside Core 2026.10.2. Native API preview of a scratch copy of the user's house ZIP with three rooms given new roomIds matched all five rooms (three by name), kept the living-room AC mapping and removed nothing; a malformed `X-Rooms-Matches` header returned 400. Browser review dialog rendered per-room cards, and room/device choices updated totals and released duplicate room choices, with zero page errors. Preview only: the local library was not replaced. Not checked on the user's production HA or on a narrow phone layout.

# 0.27.0 release validation

Final versioned build, 166 frontend tests and formatting pass. Integration ZIP inspected for correct structure, bundled frontend, version and absence of private room models. Prior native cache and reload checks below apply to the same implementation.

# Model cache and reload button — local preview, 2026-11-07

Based on published 0.26.0, preserved in `.local/model-cache`. Built integration staged through the canonical singleton helper; no version bump or publication. Existing model files, mappings and saved dashboard definitions were not edited.

- 166 frontend tests pass, including concurrent decode reuse, independent viewer resources, revision changes, retry, expiry, memory eviction, oversized admission, session separation and explicit cache clearing.
- Formatting, production manager/card build and `git diff --check` pass.
- Host Python integration suite: 58 tests, 43 pass and 15 native-runtime tests skipped. No backend code changed; native Python suite was not rerun.
- Native HA dashboard first visit reported cache miss; tab revisit reported a full cache hit for both layers. Preparation measured 355 ms cold and 28 ms warm in one local comparison (not total download/first-render time or a cross-device benchmark). Manual reload via keyboard and pointer reported fresh cache misses and returned to a rendered scene.
- Button is visible at the bottom right beside fullscreen; checked at the desktop and naturally compact browser sizes. Capture: `/tmp/three-d-rooms-model-cache.jpg` (private, outside package).
- A generic HA console `Object` error was observed; no shader error was reported in the inspected log. Physical devices, HACS download flow, prolonged browsing and production HA were not tested. Session caches do not persist across full browser refreshes; GPU compilation/first render still occurs for new viewers.

# 0.26.0 release validation

See [0.26.0 checks](docs/validation-0.26.0.md). All included device-management features and the retained renderer fix were checked in the packaged native integration.

# 0.25.1 rendering fix

See [release validation](docs/validation-0.25.1.md).

# 0.25.0 release validation

See [release checks](docs/validation-0.25.0.md) for packaged integration verification and remaining limits.

# Direct card editing and compact resets — local preview, 2026-11-07

Linked card fields remain editable. Edits automatically become per-card values; a small Reset beside the field label appears only when its value differs from the saved view. Reset and manually entering the inherited value both restore inheritance. Removed override checkboxes and repeated information controls. Narrow editor columns stack their numeric fields.

153 frontend tests, formatting and build pass. Native browser checks render the actual editor element using the existing Home Assistant theme/data, verify direct editing, per-field reset, manually restored inheritance and desktop/390px layouts. No models or saved views changed; no persistent fixtures created. Private screenshots and scripts remain in local evidence. Unreleased local preview only.

# Auto height and fullscreen — local preview, 2026-11-07

Added the card Height mode selector (fixed or auto), `height: auto`, viewport-aware card sizing including title/device tray, and supported-browser fullscreen toggle. Fixed height and linked saved-view overrides remain compatible. Native device dialogs exit fullscreen before opening.

153 frontend tests, format check and production build passed. Native browser checks on the existing singleton passed at 1440×1000, 1200×720, 390×844 and 844×390: card bottom matches viewport bottom, canvas follows scene height, fullscreen enters/exits, fixed 420px restores correctly, tray stays within height, native entity dialog exits fullscreen. Models and saved views unchanged; temporary dashboard removed; no page errors. Private screenshots/scripts in `.local/dashboard-workspace-evidence/autoheight-*`. Physical phones and browser-specific fullscreen support untested. Local preview only, no HACS release/version bump.

# Shared AC icon — local preview, 2026-11-07

Dashboard climate controls now use the same wall-mounted AC SVG as the viewer and marker editor. Other device icons continue to follow Home Assistant. One shared glyph prevents the two views diverging; live state badges, colors and native AC controls remain functional.

152 frontend tests, formatting and build pass. Native browser checks verify identical viewer/card paths, persistence through live state updates, room/tray display and opening the Home Assistant climate dialog. Models, mappings and saved views unchanged; no persistent test views created. Private evidence retained outside package. Unreleased local preview only.

# Device anchor alignment — local preview, 2026-11-07

Removed the unconditional 24px rightward displacement of the icon's left edge. Icons now center on the projected model anchor at every size, matching the viewer dots. Existing explicit 3D offsets and viewport edge clamping remain supported.

Audited the actual imported GLBs: hallway light anchors are horizontally inside their fixture bounds; blind anchors sit at the top of the matching shutter, with a roughly 2.15cm separation from its thin mesh. Native browser checks confirm derived house/floor anchors equal source-room anchors transformed by the same member matrices used for the geometry. Across room/floor/house views, three sizes and top/rotated cameras, 168 visible non-clamped icon-center checks pass with maximum numerical error below 0.001px. Existing models, mappings and saved views unchanged. No page errors. No persistent browser test fixtures created.

152 frontend tests, formatting and build pass. This change is entirely frontend; the previous native backend suite remains applicable. Screenshots and detailed model audit are private local evidence. Local preview only; no HACS publication.

# View-wide device defaults — local preview, 2026-11-07

Added a Defaults for this view box for visibility, state labels, size and room/tray placement. Per-device overrides inherit untouched fields. Use view defaults clears appearance overrides while retaining position offsets. Existing saved customizations remain intact.

151 frontend tests and 13 native Core tests pass; host tests pass (38, with 13 native-only skips). Formatting and build pass. Native browser checks verify editing defaults, preserving individual overrides, restoring inheritance, saving settings, card preview and 390px layout. Original models/mappings/views unchanged; temporary view removed. No page errors. Private evidence remains outside the package. Unreleased; no version bump or publication.

# Buttons, floor plan and entity controls — local preview, 2026-11-07

149 frontend tests pass; 38 host Python tests pass with 13 native-only skips; all 13 native Core tests pass inside the existing singleton. Formatting and production build pass.

Native browser checks cover whole-house, floor and room creation, true top-down orthographic cameras from both toolbar and projection selector, saved marker presentation, entity buttons in previews and direct linked dashboard cards, and opening the native AC dialog from the whole-house view. Desktop and 390px layouts checked. Original models, mappings and saved views remain unchanged; temporary views and dashboard were removed. No browser page errors. Native command tests verify mapped services and reject unknown controls; the browser check did not change physical devices.

The previous room-only restriction below is superseded: all spaces support device buttons and per-view presentation. Private screenshots and scripts are retained in `.local/dashboard-workspace-evidence`. Unreleased local preview only; no version bump or HACS publication. Physical phones and production devices remain untested.

# Dashboard workspace — local preview, 2026-11-07

147 frontend tests pass; host Python tests pass with 13 native-only skips. Native browser checks and direct linked dashboard cards pass after restarting the singleton, with original rooms/mappings/views unchanged and disposable test content removed. See [workspace validation](docs/validation-dashboard-workspace.md). Built on the unreleased house-management preview, no new HACS release.

# House management and floor selection — local preview, 2026-11-07

Built on published 0.24.0 (99e15d6), without a new release or version bump. Source retained in .local/house-management; older root and full-house work preserved.

143 frontend tests pass; 38 host Python tests pass (13 native-only skips); tests cover atomic replacement, preview without mutation, compatible mappings/settings, conflicting IDs, stale confirmations, rollback and scoped deletion. Native Core 2026.10.2 tests pass, including administrator-only preview/replacement and house deletion. Browser checks saved a temporary floor-specific view and verified its model scope, cancelled deletion of the real house, then previewed/replaced/deleted a disposable synthetic house. Temporary view and house removed; original models unchanged. No browser page errors.

Existing test container, config and private AC helper retained. No production devices touched. No HACS publication; physical devices/phones untested.

# 0.24.0 — Full-house imports and workspace

Release checks pass; see [release validation](docs/validation-0.24.0.md) for artifact, native runtime and browser results and remaining limits. Persistent room catalog unchanged.

# 0.23.0 — houses, floors and room appearance

Release validation is recorded in [docs/validation-0.23.0.md](docs/validation-0.23.0.md). Frontend, host and native tests pass; the packaged integration loads with the persistent room catalog unchanged. See the report for scope and remaining limits.

# 0.22.0 release validation

Device-icon editing, 3D positioning, per-device presentation/Undo, shared thumbnails and responsive camera improvements. All 113 frontend tests, 18 host Python tests and 11 native Core tests pass; exact integration ZIP, restart persistence and a linked real dashboard verified. Original rooms/views retained. Release checks are recorded in [docs/validation-0.22.0.md](docs/validation-0.22.0.md).

# 0.21.0 release validation

- Dedicated Dashboard views gallery and focused view editor. All 92 frontend tests, 16 host Python tests and 9 native integration tests pass; the host-native skips were run separately in Core 2026.10.2.
- Exact integration ZIP tested through the singleton helper, retaining rooms/mappings/views. Gallery, direct creation, return navigation, device tab and empty state verified. Version, archive, privacy and frontend-reference checks pass. Details: [docs/validation-0.21.0.md](docs/validation-0.21.0.md).
- Production/physical devices and actual HACS download not tested.

# 0.20.0 release validation

- Dashboard previews, optional card titles and proportional thumbnails. All 91 frontend tests, 16 host Python tests and 9 native Home Assistant tests pass. The host skips the native tests; those were run separately in Core 2026.10.2.
- Exact integration ZIP staged in the existing singleton runtime, preserving persistent rooms/mappings/views. Package and direct dashboard rendering verified. Details: [docs/validation-0.20.0.md](docs/validation-0.20.0.md).
- No production/physical-device or HACS-download check.

# 0.19.0: Limestone & Clay UI

See [release validation](docs/validation-0.19.0.md) for isolated build, archive and native Home Assistant checks.

# 0.18.0: linked saved views and field overrides

See [release validation](docs/validation-0.18.0.md) for the isolated build, exact ZIP checks and native Home Assistant results.

# 0.16.0: adjustable desk device

- Original private office: verified tabletop heights 0.73 / 1.00 / 1.30 m, fixed feet, return to the measured 0.782 m rest pose, and browser slider persistence. Authoring build and all 8 viewer tests pass. Moving assembly retains existing object-edit paths.
- Imported ZIP: schema, GLB numeric rest metadata, daylight, and existing roller-shade validation pass. Tested imported motion at minimum, midpoint and maximum; cover percentage does not override centimetre height, and unavailable numeric state retains the last valid pose.
- Manager with disposable simulated entities: one desk card, one settings box containing all six entity mappings, four initially blank macro names, custom-name save/reload/clear, entity-icon state propagation, numeric set_value, cover open/stop/close and four distinct button presses pass. Browser error collection was empty. Simulated icon elements verified the supplied HA state objects; actual HA icon rendering is not native-runtime verification.
- HACS source: all 76 Node tests pass, including numeric bounds/steps/units, grouped-device roles, macro action dispatch, custom-name persistence and dashboard controls. Formatting check and manager/card builds pass. The Python suite passes 15 tests and skips 8 native HA tests on the host; these include added numeric and preset service tests.
- Native HA was attempted but unavailable: Docker Desktop's engine reports that dockerd exited before its API started. No real HA entities or household devices were contacted. All application versions are synchronized to 0.16.0 and integration bundles rebuilt for release. Native HA/device verification remains outstanding.
- Private room ZIP, photos and screenshots remain ignored/local. Existing standalone light/cover uploads keep their prior behavior. Native model replacement preserves custom macro names for surviving desk/macro IDs.

# 0.15.0: restored room navigation cube

- Restored the existing camera-linked cube to the main room viewport and removed its dependency on the saved-view editor’s Advanced section. Hidden while rooms load or after deletion.
- Frontend: all 70 tests pass (including tap versus drag, cancellation, keyboard rotation and camera framing checks); formatting check and manager/card integration build pass. The initial sandboxed test run could not bind localhost; rerunning with local networking permitted passed.
- Python: 13 tests pass, 6 native Home Assistant tests skip because Home Assistant is not installed in the host Python environment.
- Local standalone browser: cube visible in Devices; selecting Top updates its orientation; cube remains available in the saved-view editor with Advanced collapsed.
- Native Home Assistant, HACS installation, mobile devices and physical devices were not exercised for this frontend-only change. All application versions synchronized to 0.15.0 for release.

- Follow-up: reduced cube from 104px to 72px, removed Views picker, and verified a real browser drag rotates both room and cube without a pointer-release snap. Mouse/touch pointer capture and cancellation are handled; physical touch devices remain untested.

- Release artifacts: integration ZIP (21 files) and legacy source ZIP (67 files) pass archive integrity checks. Integration layout, manifest version and referenced frontend assets are verified; archives contain no private GLBs, photos, model-export folders, runtime data or credentials.

- 0.16.0 release archives: integration ZIP contains 21 files; source ZIP contains 74 files including the desk-device contract. Both pass archive integrity checks. Manifest/version, referenced frontend assets, bundled card, and private-asset exclusions verified. No household captures, model ZIPs, mappings or credentials are attached.
