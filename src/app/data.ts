export const categories = [
  { id: 'seating',  label: 'Seating',  icon: 'Sofa' },
  { id: 'tables',   label: 'Tables',   icon: 'Table' },
  { id: 'storage',  label: 'Storage',  icon: 'Package' },
  { id: 'lighting', label: 'Lighting', icon: 'Lightbulb' },
  { id: 'decor',    label: 'Decor',    icon: 'Leaf' },
  { id: 'bedroom',  label: 'Bedroom',  icon: 'BedDouble' },
];

export const furnitureItems: Record<string, any[]> = {
  seating: [
    { typeId: 'ModernSofa',    name: 'Sofa',          desc: '3-seat, 210×90 cm',  icon: 'Sofa',      w: 210, d: 90 },
    { typeId: 'LoveSeat',      name: 'Love Seat',     desc: '2-seat, 140×85 cm',  icon: 'Sofa',      w: 140, d: 85 },
    { typeId: 'ChaiseLounger', name: 'Chaise',        desc: 'Chaise lounge',       icon: 'Minus',     w: 180, d: 75 },
    { typeId: 'Armchair',      name: 'Armchair',      desc: 'Accent chair, 75×80', icon: 'Armchair',  w: 75,  d: 80 },
    { typeId: 'Ottoman',       name: 'Ottoman',       desc: 'Round, ⌀60 cm',       icon: 'Circle',    w: 60,  d: 60 },
    { typeId: 'DiningChair',   name: 'Dining Chair',  desc: 'Side chair, 45×50',   icon: 'Armchair',  w: 45,  d: 50 },
    { typeId: 'BarStool',      name: 'Bar Stool',     desc: 'Counter stool h75',   icon: 'Circle',    w: 40,  d: 40 },
  ],
  tables: [
    { typeId: 'CoffeeTable',   name: 'Coffee Table',  desc: 'Low, 120×60 cm',     icon: 'Table',     w: 120, d: 60 },
    { typeId: 'SideTable',     name: 'Side Table',    desc: 'Round, ⌀45 cm',      icon: 'LayoutGrid',w: 45,  d: 45 },
    { typeId: 'Console',       name: 'Console',       desc: '130×35 cm',           icon: 'Minus',     w: 130, d: 35 },
    { typeId: 'DiningTable',   name: 'Dining Table',  desc: '180×90 cm, seats 6',  icon: 'Table',     w: 180, d: 90 },
    { typeId: 'DeskTable',     name: 'Desk',          desc: 'Writing desk 140×65', icon: 'Monitor',   w: 140, d: 65 },
    { typeId: 'NightStand',    name: 'Night Stand',   desc: 'Bedside, 45×40 cm',  icon: 'LayoutGrid',w: 45,  d: 40 },
  ],
  storage: [
    { typeId: 'Bookshelf',     name: 'Bookshelf',     desc: 'Tall, 80×180 cm',    icon: 'Book',      w: 80,  d: 40 },
    { typeId: 'TVStand',       name: 'TV Console',    desc: 'Media, 150×50 cm',   icon: 'Tv',        w: 150, d: 50 },
    { typeId: 'Dresser',       name: 'Dresser',       desc: '6-drawer, 120×80',   icon: 'Package',   w: 120, d: 50 },
    { typeId: 'WardrobeUnit',  name: 'Wardrobe',      desc: 'Sliding door, 200cm',icon: 'Package',   w: 200, d: 60 },
    { typeId: 'ShoeRack',      name: 'Shoe Rack',     desc: 'Entryway, 90×30',    icon: 'Layers',    w: 90,  d: 30 },
    { typeId: 'KitchenIsland', name: 'Kitchen Island',desc: 'Counter, 150×80',    icon: 'LayoutGrid',w: 150, d: 80 },
  ],
  lighting: [
    { typeId: 'FloorLamp',     name: 'Floor Lamp',    desc: 'Arc, h160 cm',       icon: 'Lightbulb', w: 40,  d: 40 },
    { typeId: 'PendantLight',  name: 'Pendant',       desc: 'Hanging pendant',    icon: 'Circle',    w: 30,  d: 30 },
    { typeId: 'TableLamp',     name: 'Table Lamp',    desc: 'Ceramic, h40 cm',    icon: 'Lightbulb', w: 20,  d: 20 },
    { typeId: 'CeilingLight',  name: 'Ceiling Light', desc: 'Flush mount',        icon: 'Sun',       w: 40,  d: 40 },
    { typeId: 'WallSconce',    name: 'Wall Sconce',   desc: 'Pair of sconces',    icon: 'Zap',       w: 15,  d: 10 },
  ],
  decor: [
    { typeId: 'Plant',         name: 'Plant',         desc: 'Potted, h90 cm',     icon: 'Leaf',      w: 40,  d: 40 },
    { typeId: 'Rug',           name: 'Area Rug',      desc: '200×140 cm',         icon: 'Square',    w: 200, d: 140 },
    { typeId: 'FloorMirror',   name: 'Floor Mirror',  desc: 'Full-length mirror', icon: 'Maximize',  w: 65,  d: 6 },
    { typeId: 'WallArt',       name: 'Wall Art',      desc: 'Canvas 80×60 cm',    icon: 'Image',     w: 80,  d: 5 },
    { typeId: 'FlowerVase',    name: 'Vase',          desc: 'Ceramic vase',       icon: 'Flower',    w: 15,  d: 15 },
    { typeId: 'RoomDivider',   name: 'Room Divider',  desc: 'Folding screen 4-panel', icon: 'Columns',   w: 160, d: 4 },
  ],
  bedroom: [
    { typeId: 'QueenBed',      name: 'Queen Bed',     desc: 'Queen frame, 160×200', icon: 'BedDouble', w: 160, d: 200 },
    { typeId: 'KingBed',       name: 'King Bed',      desc: 'King frame, 180×200', icon: 'BedDouble', w: 180, d: 200 },
    { typeId: 'NightStand',    name: 'Night Stand',   desc: 'Bedside, 45×40 cm',  icon: 'LayoutGrid',w: 45,  d: 40 },
    { typeId: 'Dresser',       name: 'Dresser',       desc: '6-drawer, 120×80',   icon: 'Package',   w: 120, d: 50 },
    { typeId: 'WardrobeUnit',  name: 'Wardrobe',      desc: 'Sliding door, 200cm',icon: 'Package',   w: 200, d: 60 },
    { typeId: 'Vanity',        name: 'Vanity Table',  desc: 'Dressing table',     icon: 'Sparkles',  w: 90,  d: 45 },
  ],
};

export const matColors: Record<string, string[]> = {
  fabric:  ['#8A8478', '#7A8B6F', '#3D4F5F', '#C17F59', '#E8DCC8', '#C49898', '#4A4A4A', '#6B7D3F', '#B8706A', '#7B8EA0'],
  leather: ['#9A6B3C', '#2D2D2D', '#6B4226', '#6B2D3E', '#C4A882', '#F0EDE8', '#8B3A3A', '#3A5C4E'],
  wood:    ['#B8956A', '#5C4033', '#D4A76A', '#8B4513', '#E0C8A0', '#3B3B3B', '#A0522D', '#DEB887'],
  metal:   ['#C9A96E', '#C0C0C0', '#333333', '#B5A642', '#B87333', '#A0A0A8', '#708090', '#CD7F32'],
};
