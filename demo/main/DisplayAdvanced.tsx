import { useState } from 'react';
import { Avatar, Badge, BarChart, Button, Card, Chip, ChipGroup, ChordDiagram, CirclePacking, Divider, FunnelChart, Image, ImageList, List, NavLink, PieChart, RoseChart, ScatterChart, Sparkline, Timeline, Treeview, Window } from '../../src/index';
import type { DemoSectionMeta } from './shared';
import { wideSwatch } from './shared';

/** A picture for the demo (a single-color SVG with no external requests). */
const swatch = (fill: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120"><rect width="120" height="120" fill="${fill}"/></svg>`)}`;

const ROSE = [
  { label: 'Spring', value: 8 },
  { label: 'Summer', value: 14 },
  { label: 'Autumn', value: 20 },
  { label: 'Winter', value: 5 },
  { label: 'Morning', value: 11 },
  { label: 'Night', value: 2 },
];

const GALLERY = [
  { src: swatch('#c0504d'), alt: 'Red', caption: 'Red' },
  { src: swatch('#4f81bd'), alt: 'Blue', caption: 'Blue' },
  { src: swatch('#9bbb59'), alt: 'Green', caption: 'Green' },
  { src: 'demo-missing.png', alt: 'Broken picture', caption: 'Cannot load' },
  { src: swatch('#f79646'), alt: 'Orange', caption: 'Orange' },
  { src: swatch('#8064a2'), alt: 'Purple', caption: 'Purple' },
];

const ROUTES = [
  { source: 'village', target: 'forest', value: 6 },
  { source: 'village', target: 'port', value: 3 },
  { source: 'forest', target: 'castle', value: 4 },
  { source: 'port', target: 'castle', value: 5 },
  { source: 'castle', target: 'village', value: 2 },
  { source: 'port', target: 'forest', value: 1 },
];

const ROUTE_NODES = [
  { id: 'village', label: 'Village' },
  { id: 'forest', label: 'Forest' },
  { id: 'port', label: 'Harbor' },
  { id: 'castle', label: 'White' },
];

const JOURNEY = [
  { title: 'Leave the village', time: 'Day 1', content: 'Set out with bread and water.' },
  { title: 'Pass through the forest', time: 'Day 3' },
  { title: 'Reach the tower', time: 'Day 5', content: 'Toward the light of the window.', current: true },
  { title: 'Way back', time: 'From now on' },
];

const SUPPLY_PACK = [
  {
    id: 'food',
    label: 'Food',
    children: [
      { id: 'bread', label: 'Bread', value: 30 },
      { id: 'water', label: 'Water', value: 22 },
      { id: 'meat', label: 'Meat', value: 12 },
    ],
  },
  {
    id: 'gear',
    label: 'Items',
    children: [
      { id: 'rope', label: 'Rope', value: 18 },
      { id: 'torch', label: 'Torch', value: 10 },
    ],
  },
  { id: 'gold', label: 'Gold coin', value: 26 },
];

const SYSTEM_TREE = [
  {
    value: 'items',
    label: 'Items',
    children: [
      { value: 'potion', label: 'Medicine' },
      { value: 'key', label: 'Key', disabled: true },
      { value: 'map', label: 'Map' },
    ],
  },
  { value: 'magic', label: 'Magic', children: [{ value: 'fire', label: 'Fire', children: [{ value: 'fire2', label: 'Fire II' }] }] },
  { value: 'save', label: 'Save' },
];

export const meta: DemoSectionMeta = { order: 150 };

export default function DisplayAdvancedSection() {
  const [routeSel, setRouteSel] = useState<string | null>('castle');
  const [systemNode, setSystemNode] = useState('potion');
  const [weaponPoint, setWeaponPoint] = useState<string | null>(null);
  const [supplyItem, setSupplyItem] = useState<string | null>('rope');
  const [chips, setChips] = useState<string[]>(['fire']);
  const chipOptions = [
    { value: 'fire', label: 'Fire' },
    { value: 'water', label: 'Water' },
    { value: 'wind', label: 'Wind' },
    { value: 'dark', label: 'Darkness', disabled: true },
  ];
  return (
    <section className="demo-section">
      <h2>Advanced display (cards, images, time series, line charts, hierarchy)</h2>
      <div className="demo-stack">
        <Card
          header="Notice"
          media={<Image src={wideSwatch('#4f81bd')} alt="Blue picture" aspectRatio="16 / 6" />}
          actions={
            <>
              <Button>Later</Button>
              <Button>See</Button>
            </>
          }
        >
          A new map has arrived.
        </Card>
        <div className="demo-row">
          <Image src="demo-missing.png" alt="Picture that cannot be loaded" aspectRatio="4 / 3" style={{ width: '10rem' }} />
          <Image alt="No picture" aspectRatio="4 / 3" fallback="No picture" style={{ width: '10rem' }} />
        </div>
        <ImageList aria-label="Gallery" items={GALLERY} columns={3} />
        <Window title="Travel log">
          <Timeline aria-label="Travel log" items={JOURNEY} />
        </Window>
        <div className="demo-row">
          <Sparkline aria-label="HP over time" values={[40, 55, 48, 70, 62, 90, 82]} />
          <Sparkline aria-label="MP over time (with area)" values={[30, 28, 35, 20, 25, 40, 38]} area />
          <Sparkline values={[5, 5, 5]} />
        </div>
        <Window title="Bar chart">
          <div className="demo-row">
            <BarChart
              aria-label="Weapon attack power"
              showValues
              data={[
                { label: 'Sword', value: 40 },
                { label: 'Axe', value: 65 },
                { label: 'Bow', value: 30 },
                { label: 'Staff', value: 50 },
              ]}
            />
            <BarChart
              aria-label="Status changes (plus and minus)"
              showValues
              data={[
                { label: 'Strength', value: 12 },
                { label: 'Agility', value: -8 },
                { label: 'Magic power', value: 5 },
              ]}
            />
          </div>
          <BarChart
            aria-label="Damage range by level"
            orientation="horizontal"
            showValues
            data={[
              { label: 'Lv1', range: [5, 12] },
              { label: 'Lv2', range: [10, 22] },
              { label: 'Lv3', range: [18, 35] },
            ]}
          />
        </Window>
        <div className="demo-row">
          <PieChart
            aria-label="Breakdown of items"
            data={[
              { label: 'Weapon', value: 50 },
              { label: 'Armor', value: 30 },
              { label: 'Items', value: 20 },
            ]}
          />
          <PieChart
            donut
            aria-label="Guild headcount (donut)"
            formatValue={(v) => `${v} members`}
            data={[
              { label: 'Warrior', value: 8 },
              { label: 'Mage', value: 5 },
              { label: 'Cleric', value: 4 },
              { label: 'Thief', value: 3 },
              { label: 'Approval', value: 2 },
              { label: 'Minstrel', value: 1 },
              { label: 'Hero', value: 1 },
            ]}
          />
        </div>
        <div className="demo-row">
          <RoseChart aria-label="Harvest by season" data={ROSE} />
          <RoseChart aria-label="With the maximum set to 30 (no guide ring)" max={30} grid={false} data={ROSE} />
        </div>
        <Window title="Weapon table">
          <ScatterChart
            aria-label="Weapon attack power and weight"
            xLabel="Weight"
            yLabel="Attack power"
            series={[
              { name: 'Sword', points: [{ x: 3, y: 12 }, { x: 5, y: 18 }, { x: 8, y: 30 }, { x: 6, y: 22 }] },
              { name: 'Axe', points: [{ x: 9, y: 28 }, { x: 12, y: 40 }, { x: 14, y: 46 }] },
              { name: 'Staff', points: [{ x: 2, y: 6 }, { x: 4, y: 9 }] },
            ]}
            value={weaponPoint}
            onValueChange={setWeaponPoint}
          />
        </Window>
        <Window title="Narrowing down adventures">
          <FunnelChart
            aria-label="Narrowing down adventures"
            showRate
            taper
            items={[
              { label: 'Entered the town', value: 1200 },
              { label: 'Headed to the shrine', value: 640 },
              { label: 'Challenged the boss', value: 210, tone: 'warning' },
              { label: 'Defeated', value: 84, tone: 'success' },
            ]}
          />
        </Window>
        <div className="demo-row">
          <ChordDiagram aria-label="Travel between places" nodes={ROUTE_NODES} links={ROUTES} value={routeSel} onValueChange={setRouteSel} />
          <ChordDiagram aria-label="Travel (display only)" links={ROUTES} />
          <ChordDiagram aria-label="Travel (disabled)" nodes={ROUTE_NODES} links={ROUTES} defaultValue="port" disabled />
        </div>
        <div className="demo-row">
          <CirclePacking aria-label="Breakdown of items" items={SUPPLY_PACK} />
          <CirclePacking
            aria-label="Choose items"
            items={SUPPLY_PACK}
            value={supplyItem}
            onValueChange={setSupplyItem}
          />
          <span>Chosen item: {supplyItem ?? 'None'}</span>
          <CirclePacking aria-label="Unusable items" items={SUPPLY_PACK} defaultValue="bread" disabled />
        </div>
        <Window title="System">
          <Treeview
            aria-label="System"
            nodes={SYSTEM_TREE}
            value={systemNode}
            onValueChange={setSystemNode}
            defaultExpanded={['items']}
          />
          <span>Chosen item: {systemNode}</span>
        </Window>
      </div>
      <h2>Display basics (small pieces, faces, dividers, lists, navigation)</h2>
      <Window title="Appearance parts">
        <div className="demo-stack">
          <ChipGroup aria-label="Attribute" options={chipOptions} value={chips} onValueChange={setChips} />
          <span>Chosen: {chips.join(', ') || 'None'}</span>
          <div className="demo-row">
            <Chip>Display only</Chip>
            <Chip onRemove={() => undefined}>Removable</Chip>
            <Chip defaultSelected onRemove={() => undefined}>
              Selectable and removable
            </Chip>
            <Chip disabled onRemove={() => undefined}>
              Disabled
            </Chip>
          </div>
          <div className="demo-row">
            <Avatar name="Hero" size="sm" />
            <Avatar name="Mage" status="success" statusLabel="Online" />
            <Avatar name="Cleric" size="lg" status="warning" statusLabel="Stone" />
            <Avatar src="data:image/gif;base64,R0lGODlhAQABAIAAAAUEBAAAACwAAAAAAQABAAACAkQBADs=" alt="Image" />
            <Avatar fallback="★" />
            <Avatar />
          </div>
          <Divider />
          <Divider>Or</Divider>
          <div className="demo-row">
            <span>Left</span>
            <Divider orientation="vertical" />
            <span>Right</span>
          </div>
          <List
            heading="Party"
            items={[
              { key: 'hero', title: 'Hero', subtitle: 'Level 12', prepend: <Avatar name="H" size="sm" />, append: <Badge tone="success">Healthy</Badge> },
              { key: 'mage', title: 'Mage', subtitle: 'Level 10', prepend: <Avatar name="M" size="sm" />, append: <Badge tone="warning">Poison</Badge> },
              { key: 'monk', title: 'Cleric' },
            ]}
          />
          <nav aria-label="Nav">
            <NavLink href="#home" label="Home" active />
            <NavLink href="#items" label="Items" append={<Badge>3</Badge>}>
              <NavLink href="#weapons" label="Weapon" />
              <NavLink href="#armors" label="Armor" />
            </NavLink>
            <NavLink href="#map" label="Map" disabled />
          </nav>
        </div>
      </Window>
    </section>
  );
}
