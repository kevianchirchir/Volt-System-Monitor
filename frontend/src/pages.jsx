import Chart from "./Chart.jsx";
import { useStats } from "./context/StatsContext.jsx";
import { Card, Gauge, Page, Row, Rows, Value } from "./ui.jsx";
import { speed } from "./lib.js";

export function Overview() {
  return (
    <Page title="System Overview">
      <Row cols="c3">
        <Gauge id="cpu_usage" />
        <Gauge id="memory_usage" />
        <Gauge id="disk_usage" />
      </Row>
      <Row cols="c32" fill>
        <Card title="NETWORK">
          <div className="stats">
            <div>
              <div className="h">
                <i className="dot" />
                DOWNLOAD
              </div>
              <Value id="down" className="big med" />
            </div>
            <div>
              <div className="h">
                <i className="dot up" />
                UPLOAD
              </div>
              <Value id="up" className="big med up-s" />
            </div>
          </div>
          <Chart of={["down", "up"]} />
        </Card>
        <Card title="SYSTEM">
          <Rows
            group="sys"
            keys={[
              "Operating System",
              "Architecture",
              "Processor",
              "Installed RAM",
            ]}
          />
        </Card>
      </Row>
    </Page>
  );
}

export function Processor() {
  const { get } = useStats();
  return (
    <Page title={get("sys.Processor", "Detecting Processor...")}>
      <Row cols="c12">
        <Gauge id="cpu_usage" caption="Total load" />
        <Card title="LOAD HISTORY">
          <Chart of="cpu_usage" />
        </Card>
      </Row>
      <Card title="PROCESSOR" style={{ flex: 1 }}>
        <div className="model">
          {get("sys.Processor", "Detecting processor...")}
        </div>
        <div className="row c2" style={{ gap: 36 }}>
          <div>
            <div className="rows tight">
              
              <div>
                <span>Current frequency</span>
                <em>
                  <Value id="cpu_frequency" />
                </em>
              </div>
              <div>
                <span>Physical cores</span>
                <em>
                  <Value id="cpu_cores" />
                </em>
              </div>
              <div>
                <span>Logical processors</span>
                <em>
                  <Value id="cpu_logical_core" />
                </em>
              </div>
              <div>
                <span>Threads</span>
                <em>
                  <Value id="cpu_logical_core" />
                </em>
              </div>
              <div>
                <span>Architecture</span>
                <em>
                  <Value id="cpu_architecture" />
                </em>
              </div>
              <div>
                <span>Base Clock</span>
                <em>
                  <Value id="cpu_base_clock" />
                </em>
              </div>
              <div>
                <span>Boost Clock</span>
                <em>
                  <Value id="cpu_actual_clock" />
                </em>
              </div>
              <div>
                <span>L3 Cache</span>
                <em>
                  <Value id="cpu_l3_cache" />
                </em>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </Page>
  );
}

export function Memory() {
  return (
    <Page title="Memory">
      <Row cols="c12">
        <Gauge id="memory_usage" />
        <Card title="USAGE HISTORY">
          <Chart of="memory_usage" />
        </Card>
      </Row>
      <Row cols="c2" fill>
        <Card title="PHYSICAL MEMORY">
          <Rows group="ram" keys={["Total", "Used", "Available"]} />
        </Card>
      </Row>
    </Page>
  );
}

export function Graphics() {
  const { get } = useStats();
  return (
    <Page title={get("gpu.Graphics card", "Detecting graphics card...")}>
      <Row cols="c12">
        <Gauge id="gpu_usage" />
        <Card title="LOAD HISTORY">
          <Chart of="gpu_usage" />
        </Card>
      </Row>
      <Card title="DETAILS">
        <Rows
          group="gpu"
          keys={["Graphics card", "Video memory", "Temperature"]}
        />
      </Card>
      <p className="notice">{get("gpu.notice", "")}</p>
    </Page>
  );
}

export function Network() {
  const { get, ifaces, peak, ready } = useStats();
  return (
    <Page title="Network">
      <Row cols="c2">
        <Card
          title={
            <>
              <i className="dot" />
              DOWNLOAD
            </>
          }
        >
          <Value id="down" className="big" />
          <div className="sub">
            {ready &&
              `Total received ${get("net.recv")}   Peak ${speed(peak.down)}`}
          </div>
        </Card>
        <Card
          title={
            <>
              <i className="dot up" />
              UPLOAD
            </>
          }
        >
          <Value id="up" className="big up-s" />
          <div className="sub">
            {ready && `Total sent ${get("net.sent")}   Peak ${speed(peak.up)}`}
          </div>
        </Card>
      </Row>
      <Row cols="c32" fill>
        <Card title="TRAFFIC">
          <Chart of={["down", "up"]} />
        </Card>
        <Card title="ACTIVE ADAPTERS">
          <div className="rows">
            {ifaces.map(([name, ip], i) => (
              <div key={name + i}>
                <span>{name}</span>
                <em>{ip}</em>
              </div>
            ))}
          </div>
        </Card>
      </Row>
    </Page>
  );
}
