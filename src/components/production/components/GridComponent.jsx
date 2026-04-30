import React from "react";
import { Grid } from "@mui/material";
import { styled } from "@mui/material/styles";

const GridContainer = styled("div")({
  display: "grid",
  gridTemplateAreas: `
    "topLeft topCenter topRight"
    "middleLeft middleCenter topRight"
  `,
  gridTemplateColumns: "1fr 1fr 1fr",
  gridTemplateRows: "1fr 1fr 2fr",
  gap: 2,
});

function CustomLayout() {
  return (
    <GridContainer>
      <Grid
        item
        xs={12}
        gridArea="topLeft"
        bgcolor="primary.main"
        color="white"
      >
        Top Banner
      </Grid>

      <Grid
        item
        xs={1}
        gridArea="topCenter"
        bgcolor="secondary.main"
        color="white"
      >
        Left Pane
      </Grid>

      <Grid item xs={3} gridArea="topRight" bgcolor="gray.200">
        Main Content
      </Grid>

      <Grid
        item
        xs={1}
        gridArea="middleLeft"
        bgcolor="success.main"
        color="white"
      >
        Right Ad
      </Grid>

      <Grid
        item
        xs={12}
        gridArea="middleCenter"
        bgcolor="primary.main"
        color="white"
      >
        Bottom Bar
      </Grid>
    </GridContainer>
  );
}

export default CustomLayout;
