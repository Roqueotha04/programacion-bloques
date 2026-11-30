/* Taller de eventos: pantalla para configurar al robot (una tecla y una acción por evento) con una vista previa en un mapa libre. Markup estático; lo arma ui.ts */
export function RobotBenchScreen() {
  return (
    <main className="rbench hidden" id="rbench">
      <div className="panel rb-robot">
        <div className="pedestal" id="rbPed" />
        <h2>Tu robot</h2>
        <p id="rbInfo" />
        <div className="rbdots" id="rbDots" />
      </div>
      <div className="panel rb-slots">
        <h3>
          Eventos <span className="rbcap" id="rbCap" />
        </h3>
        <div id="rbSlots" />
      </div>
      <div className="panel rb-prev">
        <h3>
          Vista previa
          <button className="bbtn small" id="rbReset">
            Reiniciar
          </button>
        </h3>
        <div className="boardwrap">
          <div className="board" id="rbBoard" />
        </div>
        <div id="rbPad" />
      </div>
    </main>
  );
}
