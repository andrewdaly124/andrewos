import { AgGridReact, AgGridReactProps } from "ag-grid-react";
import { useCallback } from "react";

import styles from "./Grid.module.scss";

type GridProps = {
  data: AgGridReactProps["rowData"];
  // TODO (generic typed params)
  columnDefs: AgGridReactProps["columnDefs"];
};

export function Grid({ data, columnDefs }: GridProps) {
  const onSortChanged = useCallback<
    NonNullable<AgGridReactProps["onSortChanged"]>
  >((e) => {
    if (!e || !e.columns || e.columns.length === 0) {
      console.warn("[SORT]: No event or sorting context");
      return;
    }

    // TODO (something about this)
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const last = e.columns.length - 1;
  }, []);

  return (
    <div style={{ height: "800px" }}>
      <AgGridReact
        className={styles.grid}
        rowData={data}
        columnDefs={columnDefs}
        onSortChanged={onSortChanged}
        gridOptions={{
          headerHeight: 32,
        }}
      />
    </div>
  );
}
