import logging

try:
    import pynvml
except ImportError:
    pynvml = None

from monitoring.hardware_detection import HardwareDetection


logger = logging.getLogger(__name__)


class GPUMonitor:
    def __init__(self):
        self._adapters = HardwareDetection().get_gpu_adapters()
        self._gpu = None

        if pynvml is not None:
            try:
                pynvml.nvmlInit()
                if pynvml.nvmlDeviceGetCount() > 0:
                    self._gpu = pynvml.nvmlDeviceGetHandleByIndex(0)
            except (OSError, pynvml.NVMLError) as error:
                logger.info("NVIDIA GPU telemetry is unavailable: %s", error)

    def get_gpu_usage(self):
        if self._gpu is None:
            return None
        try:
            return pynvml.nvmlDeviceGetUtilizationRates(self._gpu).gpu
        except pynvml.NVMLError as error:
            logger.warning("Could not read GPU utilization: %s", error)
            return None

    def get_gpu_temperature(self):
        if self._gpu is None:
            return None
        try:
            return pynvml.nvmlDeviceGetTemperature(
                self._gpu, pynvml.NVML_TEMPERATURE_GPU
            )
        except pynvml.NVMLError as error:
            logger.warning("Could not read GPU temperature: %s", error)
            return None

    def get_gpu_memory(self):
        if self._gpu is not None:
            try:
                memory = pynvml.nvmlDeviceGetMemoryInfo(self._gpu)
                return memory.total / (1024**3)
            except pynvml.NVMLError as error:
                logger.warning("Could not read NVIDIA video memory: %s", error)

        if self._adapters:
            return self._adapters[0]["memory_bytes"] / (1024**3)
        return 0.0

    def get_gpu_name(self):
        if self._adapters:
            return ", ".join(adapter["name"] for adapter in self._adapters)
        if self._gpu is not None:
            try:
                name = pynvml.nvmlDeviceGetName(self._gpu)
                return name.decode("utf-8") if isinstance(name, bytes) else name
            except pynvml.NVMLError as error:
                logger.warning("Could not read NVIDIA graphics adapter name: %s", error)
        return "Graphics adapter unavailable"

    def get_gpu_notice(self):
        if self._gpu is None:
            return "GPU utilization and temperature telemetry are unavailable for this adapter."
        return ""
