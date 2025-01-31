import { AgGridReact, AgGridReactProps } from "ag-grid-react";
import { useCallback } from "react";

import styles from "./Grid.module.scss";

type GridProps = {
  data: AgGridReactProps["rowData"];
};

export function Grid({ data }: GridProps) {
  const columnDefs: AgGridReactProps["columnDefs"] = [
    {
      field: "title",
      headerClass: styles.header,
    },
    {
      field: "artist",
      headerClass: styles.header,
    },
    {
      field: "album",
      headerClass: styles.header,
    },
    {
      field: "release_date",
      headerClass: styles.header,
    },
    {
      field: "duration",
      headerClass: styles.header,
    },
    {
      field: "added_at",
      headerClass: styles.header,
    },
  ];

  return (
    <div style={{ height: "800px" }}>
      <AgGridReact
        className={styles.grid}
        rowData={data}
        columnDefs={columnDefs}
        gridOptions={{
          headerHeight: 32,
        }}
      />
    </div>
  );
}
