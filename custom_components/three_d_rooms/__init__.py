"""3D Rooms: one local integration with an included sidebar and dashboard card."""

from pathlib import Path

from homeassistant.components import frontend, panel_custom, websocket_api
from homeassistant.components.http import StaticPathConfig
from .api import (
    HouseReplaceView,
    ModelAssetView,
    ModelOptimizedView,
    ModelReplaceView,
    ModelUploadView,
    RoomsRuntime,
    websocket_request,
    websocket_subscribe,
)
from .const import DOMAIN, STATIC_URL, VERSION
from .models import ModelStore
from .repairs import HealthMonitor, clear_issues
from .services import async_register_services
from .standalone import StandalonePageView, preload_links


async def async_setup(hass, config):
    """Register code-only static assets and authenticated APIs once per process."""
    # Scripts are named by content or carry `?v=` (see `assets_version`), so the
    # browser may keep them without asking again: asking costs every opening a
    # round trip per file. The longer paths win; those files keep their names
    # across releases and are checked each time.
    files = Path(__file__).parent / "frontend"
    await hass.http.async_register_static_paths(
        [
            StaticPathConfig(f"{STATIC_URL}/index.html", str(files / "index.html"), False),
            StaticPathConfig(f"{STATIC_URL}/basis", str(files / "basis"), False),
            StaticPathConfig(STATIC_URL, str(files), True),
        ]
    )
    hass.http.register_view(HouseReplaceView(hass))
    hass.http.register_view(ModelUploadView(hass))
    hass.http.register_view(ModelReplaceView(hass))
    hass.http.register_view(ModelAssetView(hass))
    hass.http.register_view(ModelOptimizedView(hass))
    hass.http.register_view(StandalonePageView(hass))
    websocket_api.async_register_command(hass, websocket_request)
    websocket_api.async_register_command(hass, websocket_subscribe)
    hass.data.setdefault(DOMAIN, {})
    async_register_services(hass)
    return True


async def async_setup_entry(hass, entry):
    """Open the persistent library and expose the bundled UI."""
    store = ModelStore(hass.config.path(".storage", DOMAIN))
    await hass.async_add_executor_job(store.open)
    runtime = RoomsRuntime(hass, store)
    hass.data[DOMAIN]["runtime"] = runtime
    # Existing rooms get lighter copies once, without re-uploading.
    runtime.schedule_optimize()
    # Repairs: rooms or views using removed entities, failed optimizations.
    monitor = HealthMonitor(hass, runtime)
    hass.data[DOMAIN]["health"] = monitor
    monitor.async_start()
    # The version plus the bundle's build time: browsers keep a cached card
    # otherwise, also between builds that share a version.
    card = Path(__file__).parent / "frontend" / "three-d-rooms-card.js"
    built = await hass.async_add_executor_job(lambda: int(card.stat().st_mtime))
    hass.data[DOMAIN]["assets_version"] = f"{VERSION}.{built}"
    hass.data[DOMAIN]["preload_links"] = await hass.async_add_executor_job(preload_links, card.parent)
    module_url = f"{STATIC_URL}/three-d-rooms-card.js?v={VERSION}.{built}"
    # HA loads this ES module on every frontend, including dashboard-only visits.
    # No user-managed Lovelace resource or second HACS download is needed.
    frontend.add_extra_js_url(hass, module_url)
    await panel_custom.async_register_panel(
        hass,
        frontend_url_path=DOMAIN,
        webcomponent_name="three-d-rooms-panel",
        sidebar_title="3D Rooms",
        sidebar_icon="mdi:floor-plan",
        module_url=module_url,
        require_admin=True,
    )
    return True


async def async_unload_entry(hass, entry):
    """Hide the panel, while retaining models for a later setup or recovery."""
    monitor = hass.data[DOMAIN].pop("health", None)
    if monitor is not None:
        monitor.async_stop()
        clear_issues(hass)
    runtime = hass.data[DOMAIN].get("runtime")
    if runtime is not None:
        if runtime.optimizer is not None:
            runtime.optimizer.cancel()
        async with runtime.lock:
            hass.data[DOMAIN].pop("runtime", None)
    hass.data[DOMAIN].pop("assets_version", None)
    hass.data[DOMAIN].pop("preload_links", None)
    frontend.async_remove_panel(hass, DOMAIN)
    return True
