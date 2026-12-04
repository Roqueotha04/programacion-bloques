/* Estudio de niveles («Tu mundo»): el contenido lo arma lib/game/ui.ts (openStudio) con estos id */
export function StudioScreen() {
  return (
    <main className="studio hidden" id="studio">
      <div className="stslots" id="stSlots" />
      <div className="stgrid">
        <aside className="stpal" id="stPal" />
        <section className="stcenter">
          <div className="sthead" id="stHead" />
          <div className="sttb">
            <button className="stbtn" id="stUndo" aria-label="Deshacer">
              ↶ Deshacer
            </button>
            <button className="stbtn" id="stRedo" aria-label="Rehacer">
              ↷ Rehacer
            </button>
            <button className="stbtn" id="stFrame" title="Llena de cajas el borde vacío">
              ▢ Marco
            </button>
            <button className="stbtn" id="stClear">
              Vaciar
            </button>
            <div className="seg stseg" id="stSize" />
          </div>
          <div className="boardwrap" id="stWrap">
            <div className="board editing studioboard" id="stBoard" />
          </div>
          <div className="sthud" id="stHud" />
        </section>
        <aside className="stside">
          <label className="stlabel" htmlFor="stName">
            Nombre del nivel
          </label>
          <input className="stname" id="stName" maxLength={24} autoComplete="off" />
          <div className="stcfg" id="stCfg" />
          <h4 className="stlabel">Chequeo</h4>
          <div className="stcheck" id="stCheck" />
          <div className="ststats" id="stStats" />
          <button className="bigbtn" id="stPlay">
            ▶ Probar
          </button>
          <div className="stnote" id="stNote" />
        </aside>
      </div>
    </main>
  );
}
