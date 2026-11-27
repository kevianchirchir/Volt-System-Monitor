import psutil
import cpuinfo
import platform
import re


class SystemMonitor:
    def __init__(self):
        self._cpu_info = None

    def _get_cpu_info(self):
        if self._cpu_info is None:
            self._cpu_info = cpuinfo.get_cpu_info()
        return self._cpu_info

    def get_cpu_usage(self):
        return psutil.cpu_percent(interval=0.1)

    def get_memory_usage(self):
        return psutil.virtual_memory().percent

    def get_disk_usage(self):
        return psutil.disk_usage("C:\\").percent

    def get_total_memory(self):
        return round(psutil.virtual_memory().total)

    def get_used_memory(self):
        return round(psutil.virtual_memory().used)

    def get_available_memory(self):
        return round(psutil.virtual_memory().available)

    def get_cpu_frequency(self):
        frequency = psutil.cpu_freq()
        return frequency.current if frequency else 0

    def get_logical_core_count(self):
        return psutil.cpu_count(logical=True)

    def get_core_count(self):
        return psutil.cpu_count(logical=False)

    def get_cpu_info(self):
        info = self._get_cpu_info()
        cpu_name = info["brand_raw"]

        cpu_name = re.sub(
            r"(?i)(\bCPU\s*@\s*\d+(?:\.\d+)?\s*GHz)\b.*$",
            r"\1",
            cpu_name,
        )
        cpu_name = re.sub(r"\s+\d+-Core Processor$", "", cpu_name, flags=re.IGNORECASE)

        return cpu_name.strip()

    def get_os_info(self):
        return {
            "name": platform.system(),
            "version": platform.version(),
            "release": platform.release(),
            "architecture": platform.machine(),
        }


    def get_cpu_specs(self):
        info = self._get_cpu_info()

        return {
            "name": info.get("brand_raw", "Unknown"),
            "manufacturer": info.get("vendor_id", "Unknown"),
            "architecture": info.get("arch", "Unknown"),
            "bits": info.get("bits", 0),
            "advertised_frequency": info.get("hz_advertised_friendly", "Unknown"),
            "actual_frequency": info.get("hz_actual_friendly", "Unknown"),
            "l3_cache": info.get("l3_cache_size"),
            "flags": info.get("flags", []),
        }
