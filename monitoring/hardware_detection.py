import logging
import platform

try:
    import winreg
except ImportError:
    winreg = None


logger = logging.getLogger(__name__)
DISPLAY_ADAPTERS_KEY = (
    r"SYSTEM\CurrentControlSet\Control\Class"
    r"\{4d36e968-e325-11ce-bfc1-08002be10318}"
)


class HardwareDetection:
    def get_cpu_name(self):
        return platform.processor()

    def get_gpu_adapters(self):
        if winreg is None:
            return []

        try:
            key = winreg.OpenKey(winreg.HKEY_LOCAL_MACHINE, DISPLAY_ADAPTERS_KEY)
        except OSError as error:
            logger.warning("Could not detect graphics adapters: %s", error)
            return []

        detected = []
        with key:
            index = 0
            while True:
                try:
                    adapter_key_name = winreg.EnumKey(key, index)
                except OSError:
                    break
                index += 1

                try:
                    adapter_key = winreg.OpenKey(key, adapter_key_name)
                except OSError:
                    continue
                with adapter_key:
                    try:
                        name = winreg.QueryValueEx(adapter_key, "DriverDesc")[0]
                    except OSError:
                        continue
                    if not isinstance(name, str) or not name.strip():
                        continue

                    try:
                        memory = winreg.QueryValueEx(
                            adapter_key, "HardwareInformation.MemorySize"
                        )[0]
                    except OSError:
                        memory = 0
                    if isinstance(memory, bytes):
                        memory = int.from_bytes(memory, byteorder="little")
                    if not isinstance(memory, int):
                        memory = 0
                    detected.append(
                        {"name": name.strip(), "memory_bytes": memory}
                    )
        return detected

    def get_gpu_name(self):
        adapters = self.get_gpu_adapters()
        if not adapters:
            return "Graphics adapter unavailable"
        return ", ".join(adapter["name"] for adapter in adapters)


hardware_detection = HardwareDetection
