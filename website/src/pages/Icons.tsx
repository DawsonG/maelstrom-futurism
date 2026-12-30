import { Icon } from '@maelstrom-futurism/icons';
import { Column, Container, Grid } from '@maelstrom-futurism/layout';
import CodeView from '../components/CodeView';

const Icons = () => (
  <Container>
    <h1>Icons</h1>

    <p>
      Icons are taken from Uicons by <a href="https://www.flaticon.com/uicons">Flaticon</a> unless otherwise noted.
      Alert, Check, Close, Edit, Eye, EyeOff, Info and Trash were drawn for this library.
    </p>

    <CodeView>{`<Icon icon="<name>" />`}</CodeView>

    <Grid>
      <Column xs={12} sm={6} md={4} lg={3}>
        <Icon icon="Add" /> Add
      </Column>

      <Column xs={12} sm={6} md={4} lg={3}>
        <Icon icon="AngleUp" /> AngleUp
      </Column>

      <Column xs={12} sm={6} md={4} lg={3}>
        <Icon icon="AngleRight" /> AngleRight
      </Column>

      <Column xs={12} sm={6} md={4} lg={3}>
        <Icon icon="AngleDown" /> AngleDown
      </Column>

      <Column xs={12} sm={6} md={4} lg={3}>
        <Icon icon="AngleLeft" /> AngleLeft
      </Column>

      <Column xs={12} sm={6} md={4} lg={3}>
        <Icon icon="CaretUp" /> CaretUp
      </Column>

      <Column xs={12} sm={6} md={4} lg={3}>
        <Icon icon="CaretRight" /> CaretRight
      </Column>

      <Column xs={12} sm={6} md={4} lg={3}>
        <Icon icon="CaretDown" /> CaretDown
      </Column>

      <Column xs={12} sm={6} md={4} lg={3}>
        <Icon icon="CaretLeft" /> CaretLeft
      </Column>

      <Column xs={12} sm={6} md={4} lg={3}>
        <Icon icon="Copy" /> Copy
      </Column>

      <Column xs={12} sm={6} md={4} lg={3}>
        <Icon icon="Home" /> Home
      </Column>

      <Column xs={12} sm={6} md={4} lg={3}>
        <Icon icon="MenuBurger" /> MenuBurger
      </Column>

      <Column xs={12} sm={6} md={4} lg={3}>
        <Icon icon="Search" /> Search
      </Column>

      <Column xs={12} sm={6} md={4} lg={3}>
        <Icon icon="DotsHorizontal" /> DotsHorizontal
      </Column>

      <Column xs={12} sm={6} md={4} lg={3}>
        <Icon icon="Heart" /> Heart
      </Column>

      <Column xs={12} sm={6} md={4} lg={3}>
        <Icon icon="Moon" /> Moon
      </Column>

      <Column xs={12} sm={6} md={4} lg={3}>
        <Icon icon="Upload" /> Upload
      </Column>

      <Column xs={12} sm={6} md={4} lg={3}>
        <Icon icon="Sun" /> Sun
      </Column>

      <Column xs={12} sm={6} md={4} lg={3}>
        <Icon icon="ShoppingCart" /> ShoppingCart
      </Column>

      <Column xs={12} sm={6} md={4} lg={3}>
        <Icon icon="Alert" /> Alert
      </Column>

      <Column xs={12} sm={6} md={4} lg={3}>
        <Icon icon="Check" /> Check
      </Column>

      <Column xs={12} sm={6} md={4} lg={3}>
        <Icon icon="Close" /> Close
      </Column>

      <Column xs={12} sm={6} md={4} lg={3}>
        <Icon icon="Edit" /> Edit
      </Column>

      <Column xs={12} sm={6} md={4} lg={3}>
        <Icon icon="Eye" /> Eye
      </Column>

      <Column xs={12} sm={6} md={4} lg={3}>
        <Icon icon="EyeOff" /> EyeOff
      </Column>

      <Column xs={12} sm={6} md={4} lg={3}>
        <Icon icon="Info" /> Info
      </Column>

      <Column xs={12} sm={6} md={4} lg={3}>
        <Icon icon="Trash" /> Trash
      </Column>
    </Grid>
  </Container>
);

export default Icons;
