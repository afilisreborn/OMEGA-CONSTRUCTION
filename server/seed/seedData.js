import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import MaterialCategory from '../models/MaterialCategory.js';
import Supplier from '../models/Supplier.js';
import Material from '../models/Material.js';
import Customer from '../models/Customer.js';
import Order from '../models/Order.js';
import Project from '../models/Project.js';
import StockTransaction from '../models/StockTransaction.js';
import ContactMessage from '../models/ContactMessage.js';
import ActivityLog from '../models/ActivityLog.js';

export async function seedDatabase({ force = false } = {}) {
  const existingUsers = await User.countDocuments();
  if (existingUsers > 0 && !force) {
    return { skipped: true };
  }

  if (force) {
    await Promise.all([
      User.deleteMany({}),
      MaterialCategory.deleteMany({}),
      Supplier.deleteMany({}),
      Material.deleteMany({}),
      Customer.deleteMany({}),
      Order.deleteMany({}),
      Project.deleteMany({}),
      StockTransaction.deleteMany({}),
      ContactMessage.deleteMany({}),
      ActivityLog.deleteMany({}),
    ]);
  }

  // 1. Material Categories (8)
  const categories = await MaterialCategory.insertMany([
    { name: 'Cement & Concrete', slug: 'cement-concrete', description: 'Portland cement, white cement, and ready-mix concrete' },
    { name: 'Steel & Reinforcement', slug: 'steel-reinforcement', description: 'TMT deformed bars, structural steel, and binding wire' },
    { name: 'Aggregates & Masonry', slug: 'aggregates-masonry', description: 'Crushed stone chips, Sylhet sand, and kiln bricks' },
    { name: 'Plumbing & Piping', slug: 'plumbing-piping', description: 'uPVC, HDPE, and GI pipes and fittings' },
    { name: 'Roofing & Cladding', slug: 'roofing-cladding', description: 'Corrugated sheets, steel trusses, and deck profiles' },
    { name: 'Finishing & Tiles', slug: 'finishing-tiles', description: 'Homogeneous floor tiles, wall cladding, and adhesives' },
    { name: 'Electrical & Cabling', slug: 'electrical-cabling', description: 'Armored power cables, conduits, and distribution gear' },
    { name: 'Timber & Waterproofing', slug: 'timber-waterproofing', description: 'Shuttering plywood, construction timber, and bitumen membranes' },
  ]);
  const cat = Object.fromEntries(categories.map((c) => [c.slug, c._id]));

  // 2. Suppliers (6)
  const suppliers = await Supplier.insertMany([
    {
      companyName: 'Meghna Cement & Aggregates Ltd.',
      contactPerson: 'Tariqul Islam',
      phone: '+880 1711-220401',
      email: 'supply@meghnacement-demo.bd',
      address: 'Plot 14, Tejgaon Industrial Area, Dhaka 1208',
      status: 'Active',
    },
    {
      companyName: 'Chattogram Ispat Rolling Mills',
      contactPerson: 'Mahmudul Hasan',
      phone: '+880 1819-334510',
      email: 'orders@ctgispat-demo.bd',
      address: 'Nasirabad Industrial Estate, Chattogram 4210',
      status: 'Active',
    },
    {
      companyName: 'Sylhet Stone & Sand Consortium',
      contactPerson: 'Kamrul Chowdhury',
      phone: '+880 1715-889021',
      email: 'dispatch@sylhetstone-demo.bd',
      address: 'Jaflong Road, Sylhet 3100',
      status: 'Active',
    },
    {
      companyName: 'Bengal Polymer & Pipes Industries',
      contactPerson: 'Nusrat Jahan',
      phone: '+880 1911-445218',
      email: 'sales@bengalpipes-demo.bd',
      address: 'BSCIC Industrial City, Tongi, Gazipur 1710',
      status: 'Active',
    },
    {
      companyName: 'Padma Architectural Finishes',
      contactPerson: 'Rafiqul Alam',
      phone: '+880 1712-667340',
      email: 'trade@padmafinishes-demo.bd',
      address: 'Banani Road 11, Dhaka 1213',
      status: 'Active',
    },
    {
      companyName: 'Delta Cable & Engineering Supply',
      contactPerson: 'Tanvir Ahmed',
      phone: '+880 1670-901122',
      email: 'projects@deltacable-demo.bd',
      address: 'Nawabpur Road, Old Dhaka 1100',
      status: 'Active',
    },
  ]);

  // 3. Materials (22 realistic items in BDT ৳)
  const materialsPayload = [
    {
      sku: 'OMG-CEM-001',
      name: 'OPC Portland Cement (50kg Bag)',
      category: cat['cement-concrete'],
      supplier: suppliers[0]._id,
      description: 'Ordinary Portland Cement Grade 52.5N engineered for high-rise structural columns, foundations, and heavy infrastructure.',
      unit: 'Bag',
      unitPrice: 545,
      stockQuantity: 1400,
      minStockThreshold: 250,
      specifications: { Grade: '52.5N', Weight: '50 kg', Standard: 'BDS EN 197-1' },
      imageUrl: '/images/materials/cement.svg',
      isFeatured: true,
    },
    {
      sku: 'OMG-CEM-002',
      name: 'PCC Composite Cement (50kg Bag)',
      category: cat['cement-concrete'],
      supplier: suppliers[0]._id,
      description: 'Portland Composite Cement optimized for general masonry, plastering, and residential slab casting.',
      unit: 'Bag',
      unitPrice: 515,
      stockQuantity: 980,
      minStockThreshold: 200,
      specifications: { Grade: '42.5N', Weight: '50 kg', Standard: 'CEM II/B-M' },
      imageUrl: '/images/materials/cement.svg',
    },
    {
      sku: 'OMG-RMC-003',
      name: 'Ready-Mix Concrete (3500 PSI)',
      category: cat['cement-concrete'],
      supplier: suppliers[0]._id,
      description: 'Batch-controlled structural ready-mix concrete delivered via transit mixer for commercial slabs and footings.',
      unit: 'Cubic Meter',
      unitPrice: 9200,
      stockQuantity: 180,
      minStockThreshold: 40,
      specifications: { Strength: '3500 PSI', Slump: '100-150 mm', Aggregate: '20 mm' },
      imageUrl: '/images/materials/concrete.svg',
      isFeatured: true,
    },
    {
      sku: 'OMG-STL-004',
      name: '500W TMT Reinforcement Steel Bar (16mm)',
      category: cat['steel-reinforcement'],
      supplier: suppliers[1]._id,
      description: 'High-strength seismic-resistant 500W Thermo-Mechanically Treated deformed steel rebar for primary reinforcement.',
      unit: 'Metric Ton',
      unitPrice: 96500,
      stockQuantity: 85,
      minStockThreshold: 20,
      specifications: { Diameter: '16 mm', YieldStrength: '500 MPa', Length: '12 m' },
      imageUrl: '/images/materials/steel.svg',
      isFeatured: true,
    },
    {
      sku: 'OMG-STL-005',
      name: '500W TMT Reinforcement Steel Bar (12mm)',
      category: cat['steel-reinforcement'],
      supplier: suppliers[1]._id,
      description: 'Precision-rolled 12mm 500W TMT bar ideal for slabs, beams, and shear walls.',
      unit: 'Metric Ton',
      unitPrice: 95800,
      stockQuantity: 110,
      minStockThreshold: 25,
      specifications: { Diameter: '12 mm', YieldStrength: '500 MPa', Elongation: '14%' },
      imageUrl: '/images/materials/steel.svg',
    },
    {
      sku: 'OMG-STL-006',
      name: 'Structural I-Beam Steel Girder',
      category: cat['steel-reinforcement'],
      supplier: suppliers[1]._id,
      description: 'Hot-rolled structural steel I-beam for industrial warehouses, bridges, and mezzanine framing.',
      unit: 'Metric Ton',
      unitPrice: 112000,
      stockQuantity: 14,
      minStockThreshold: 15,
      specifications: { Section: 'IPE 300', Grade: 'S355JR', Length: '12 m' },
      imageUrl: '/images/materials/steel.svg',
    },
    {
      sku: 'OMG-STL-007',
      name: 'GI Binding Wire (20 Gauge)',
      category: cat['steel-reinforcement'],
      supplier: suppliers[1]._id,
      description: 'Galvanized annealed steel binding wire for tying reinforcement cages.',
      unit: 'Coil (25kg)',
      unitPrice: 3100,
      stockQuantity: 240,
      minStockThreshold: 50,
      specifications: { Gauge: '20 SWG', Coating: 'Zinc Galvanized' },
      imageUrl: '/images/materials/steel.svg',
    },
    {
      sku: 'OMG-AGG-008',
      name: 'First-Class Machine-Pressed Bricks',
      category: cat['aggregates-masonry'],
      supplier: suppliers[2]._id,
      description: 'Uniformly fired auto-kiln clay bricks with low water absorption and high compressive strength.',
      unit: '1000 Pcs',
      unitPrice: 13500,
      stockQuantity: 320,
      minStockThreshold: 60,
      specifications: { Size: '240x115x70 mm', Strength: '2200 PSI' },
      imageUrl: '/images/materials/bricks.svg',
      isFeatured: true,
    },
    {
      sku: 'OMG-AGG-009',
      name: 'Sylhet Coarse Construction Sand (FM 2.5)',
      category: cat['aggregates-masonry'],
      supplier: suppliers[2]._id,
      description: 'Washed high-fineness-modulus Sylhet river sand free of silt for structural concrete.',
      unit: 'CFT',
      unitPrice: 78,
      stockQuantity: 8500,
      minStockThreshold: 1500,
      specifications: { FinenessModulus: '2.5+', Source: 'Sylhet Basin' },
      imageUrl: '/images/materials/aggregates.svg',
    },
    {
      sku: 'OMG-AGG-010',
      name: 'Crushed Stone Chips (3/4 Inch Downgraded)',
      category: cat['aggregates-masonry'],
      supplier: suppliers[2]._id,
      description: 'Angular crushed granite stone chips graded for high-density concrete and road base.',
      unit: 'CFT',
      unitPrice: 215,
      stockQuantity: 4200,
      minStockThreshold: 1000,
      specifications: { NominalSize: '19 mm', Abrasion: '< 22%' },
      imageUrl: '/images/materials/aggregates.svg',
    },
    {
      sku: 'OMG-AGG-011',
      name: 'Hollow Concrete Masonry Blocks (8-Inch)',
      category: cat['aggregates-masonry'],
      supplier: suppliers[2]._id,
      description: 'Acoustic and thermally insulating load-bearing hollow concrete blocks for rapid partition walls.',
      unit: 'Piece',
      unitPrice: 68,
      stockQuantity: 6200,
      minStockThreshold: 1000,
      specifications: { Dimensions: '400x200x200 mm', Density: '1850 kg/m3' },
      imageUrl: '/images/materials/bricks.svg',
    },
    {
      sku: 'OMG-PLM-012',
      name: 'uPVC Schedule 40 Pressure Pipe (4-Inch)',
      category: cat['plumbing-piping'],
      supplier: suppliers[3]._id,
      description: 'Lead-free rigid uPVC drainage and water supply pipe, 6-meter standard length.',
      unit: 'Length (6m)',
      unitPrice: 1850,
      stockQuantity: 410,
      minStockThreshold: 80,
      specifications: { Diameter: '110 mm', Pressure: 'PN 10', Length: '6 m' },
      imageUrl: '/images/materials/pipes.svg',
    },
    {
      sku: 'OMG-PLM-013',
      name: 'HDPE Underground Conduit Pipe (6-Inch)',
      category: cat['plumbing-piping'],
      supplier: suppliers[3]._id,
      description: 'High-density polyethylene pipe for municipal water mains and road culvert drainage.',
      unit: 'Length (6m)',
      unitPrice: 4600,
      stockQuantity: 18,
      minStockThreshold: 25,
      specifications: { Grade: 'PE100', Diameter: '160 mm', SDR: '11' },
      imageUrl: '/images/materials/pipes.svg',
    },
    {
      sku: 'OMG-ROF-014',
      name: 'Galvalume Corrugated Roofing Sheet (0.45mm)',
      category: cat['roofing-cladding'],
      supplier: suppliers[1]._id,
      description: 'Aluminum-zinc alloy coated industrial roofing profile with superior corrosion resistance.',
      unit: 'Sheet (10ft)',
      unitPrice: 1420,
      stockQuantity: 540,
      minStockThreshold: 100,
      specifications: { Thickness: '0.45 mm', Coating: 'AZ150', Width: '900 mm' },
      imageUrl: '/images/materials/roofing.svg',
    },
    {
      sku: 'OMG-ROF-015',
      name: 'Pre-Engineered Steel Roof Decking Panel',
      category: cat['roofing-cladding'],
      supplier: suppliers[1]._id,
      description: 'Composite galvanized floor and roof decking sheet for multi-story steel buildings.',
      unit: 'Sq. Meter',
      unitPrice: 1180,
      stockQuantity: 760,
      minStockThreshold: 120,
      specifications: { Thickness: '0.80 mm', RibDepth: '51 mm' },
      imageUrl: '/images/materials/roofing.svg',
    },
    {
      sku: 'OMG-TIL-016',
      name: 'Matte Architectural Porcelain Floor Tile (60x60cm)',
      category: cat['finishing-tiles'],
      supplier: suppliers[4]._id,
      description: 'Heavy-duty monochrome matte porcelain floor tile rated for high-traffic commercial lobbies.',
      unit: 'Box (1.44 sqm)',
      unitPrice: 2250,
      stockQuantity: 380,
      minStockThreshold: 75,
      specifications: { Finish: 'Matte R10', Size: '600x600 mm', Thickness: '9.5 mm' },
      imageUrl: '/images/materials/tiles.svg',
    },
    {
      sku: 'OMG-TIL-017',
      name: 'Polymer-Modified Tile Adhesive (25kg)',
      category: cat['finishing-tiles'],
      supplier: suppliers[4]._id,
      description: 'High-bond cementitious tile adhesive for large-format porcelain and stone cladding.',
      unit: 'Bag (25kg)',
      unitPrice: 890,
      stockQuantity: 45,
      minStockThreshold: 60,
      specifications: { Classification: 'C2TE', OpenTime: '30 min' },
      imageUrl: '/images/materials/tiles.svg',
    },
    {
      sku: 'OMG-ELC-018',
      name: 'NYM Flame-Retardant Copper Cable (4x16 sq.mm)',
      category: cat['electrical-cabling'],
      supplier: suppliers[5]._id,
      description: '99.97% pure electrolytic copper 4-core power distribution cable with FR-PVC sheath.',
      unit: 'Coil (100m)',
      unitPrice: 48500,
      stockQuantity: 42,
      minStockThreshold: 10,
      specifications: { Cores: '4 x 16 mm2', Voltage: '600/1000V', Conductor: 'Copper' },
      imageUrl: '/images/materials/cables.svg',
    },
    {
      sku: 'OMG-ELC-019',
      name: 'PVC Rigid Electrical Conduit (25mm)',
      category: cat['electrical-cabling'],
      supplier: suppliers[5]._id,
      description: 'Heavy-gauge self-extinguishing electrical conduit pipe for concealed slab wiring.',
      unit: 'Bundle (30m)',
      unitPrice: 1950,
      stockQuantity: 290,
      minStockThreshold: 50,
      specifications: { Diameter: '25 mm', Wall: 'Heavy Gauge' },
      imageUrl: '/images/materials/cables.svg',
    },
    {
      sku: 'OMG-TMB-020',
      name: 'Phenolic Film-Faced Shuttering Plywood (18mm)',
      category: cat['timber-waterproofing'],
      supplier: suppliers[4]._id,
      description: 'Reusable hardwood core marine-grade shuttering plywood for smooth architectural concrete.',
      unit: 'Sheet (8x4 ft)',
      unitPrice: 2850,
      stockQuantity: 460,
      minStockThreshold: 80,
      specifications: { Thickness: '18 mm', Glue: 'WBP Phenolic', Reuses: '15+' },
      imageUrl: '/images/materials/timber.svg',
    },
    {
      sku: 'OMG-TMB-021',
      name: 'Seasoned Garjan Construction Timber Beam',
      category: cat['timber-waterproofing'],
      supplier: suppliers[4]._id,
      description: 'Kiln-seasoned structural Garjan hardwood timber for formwork bracing and scaffolding.',
      unit: 'CFT',
      unitPrice: 2400,
      stockQuantity: 310,
      minStockThreshold: 50,
      specifications: { Species: 'Garjan Hardwood', Moisture: '< 14%' },
      imageUrl: '/images/materials/timber.svg',
    },
    {
      sku: 'OMG-WTP-022',
      name: 'APP Bituminous Waterproofing Membrane (4mm)',
      category: cat['timber-waterproofing'],
      supplier: suppliers[4]._id,
      description: 'Torch-on SBS/APP modified bitumen waterproofing roll for roof slabs, basements, and bridges.',
      unit: 'Roll (10 sqm)',
      unitPrice: 5400,
      stockQuantity: 125,
      minStockThreshold: 30,
      specifications: { Thickness: '4 mm', Reinforcement: 'Polyester 180g' },
      imageUrl: '/images/materials/waterproofing.svg',
    },
  ];
  const materials = await Material.insertMany(materialsPayload);

  // 4. Customers (10 Bangladesh-based construction firms/clients)
  const customers = await Customer.insertMany([
    {
      name: 'Engr. Farhan Rahman',
      companyName: 'Rahman Infrastructure Builders',
      email: 'procurement@rahmanbuilders-demo.bd',
      phone: '+880 1711-501001',
      address: 'House 22, Road 7, Dhanmondi, Dhaka 1205',
      totalOrders: 0,
      totalSpent: 0,
    },
    {
      name: 'Sadia Afrin',
      companyName: 'Afrin Urban Developments Ltd.',
      email: 'sadia@afrindevelopments-demo.bd',
      phone: '+880 1812-501002',
      address: 'Gulshan Avenue, Plot 45, Dhaka 1212',
      totalOrders: 0,
      totalSpent: 0,
    },
    {
      name: 'Kamal Uddin',
      companyName: 'Chattogram Port Logistics Co.',
      email: 'kamal@ctglogistics-demo.bd',
      phone: '+880 1713-501003',
      address: 'Agrabad Commercial Area, Chattogram 4100',
      totalOrders: 0,
      totalSpent: 0,
    },
    {
      name: 'Nabilah Karim',
      companyName: 'Karim & Associates Architects',
      email: 'nabilah@karimarch-demo.bd',
      phone: '+880 1914-501004',
      address: 'Banani DOHS, Road 4, Dhaka 1206',
      totalOrders: 0,
      totalSpent: 0,
    },
    {
      name: 'Zahirul Haque',
      companyName: 'Padma Valley Contractors',
      email: 'zahir@padmacontractors-demo.bd',
      phone: '+880 1715-501005',
      address: 'Mawa Ferry Ghat Road, Munshiganj 1530',
      totalOrders: 0,
      totalSpent: 0,
    },
    {
      name: 'Tasnim Chowdhury',
      companyName: 'Sylhet Horizon Properties',
      email: 'tasnim@sylhethorizon-demo.bd',
      phone: '+880 1716-501006',
      address: 'Zindabazar Commercial Plaza, Sylhet 3100',
      totalOrders: 0,
      totalSpent: 0,
    },
    {
      name: 'Imran Hossain',
      companyName: 'Gazipur Industrial Parks Ltd.',
      email: 'imran@gazipurparks-demo.bd',
      phone: '+880 1617-501007',
      address: 'Konabari Industrial Zone, Gazipur 1700',
      totalOrders: 0,
      totalSpent: 0,
    },
    {
      name: 'Shafiqur Rahman',
      companyName: 'Rajshahi Civic Engineering',
      email: 'shafiq@rajshahicivic-demo.bd',
      phone: '+880 1718-501008',
      address: 'Shaheb Bazar, Rajshahi 6100',
      totalOrders: 0,
      totalSpent: 0,
    },
    {
      name: 'Mehedi Hasan',
      companyName: 'Khulna Delta Marine Works',
      email: 'mehedi@khulnadelta-demo.bd',
      phone: '+880 1819-501009',
      address: 'KDA Avenue, Khulna 9100',
      totalOrders: 0,
      totalSpent: 0,
    },
    {
      name: 'Arifur Islam',
      companyName: 'Uttara Smart Homes',
      email: 'arif@uttarasmart-demo.bd',
      phone: '+880 1720-501010',
      address: 'Sector 11, Uttara, Dhaka 1230',
      totalOrders: 0,
      totalSpent: 0,
    },
  ]);

  // 5. Demo Users (Admin, Staff, Customer)
  const [adminHash, staffHash, customerHash] = await Promise.all([
    bcrypt.hash('Admin@123', 10),
    bcrypt.hash('Staff@123', 10),
    bcrypt.hash('Customer@123', 10),
  ]);

  const users = await User.insertMany([
    {
      username: 'admin',
      passwordHash: adminHash,
      fullName: 'A. K. M. Rezaul Karim',
      role: 'admin',
      isActive: true,
    },
    {
      username: 'staff',
      passwordHash: staffHash,
      fullName: 'Farhana Yasmin',
      role: 'staff',
      isActive: true,
    },
    {
      username: 'customer',
      passwordHash: customerHash,
      fullName: 'Engr. Farhan Rahman',
      role: 'customer',
      customerId: customers[0]._id,
      isActive: true,
    },
  ]);

  await Customer.findByIdAndUpdate(customers[0]._id, { userId: users[2]._id });

  // 6. Seed 10 Realistic Orders across multiple months & statuses
  const now = new Date();
  const daysAgo = (n) => new Date(now.getTime() - n * 24 * 60 * 60 * 1000);

  const seedOrdersSpec = [
    {
      orderNumber: 'OMG-261001-1042',
      customer: customers[0]._id,
      createdBy: users[2]._id,
      items: [
        { material: materials[0], quantity: 200 },
        { material: materials[3], quantity: 5 },
      ],
      status: 'Delivered',
      shippingAddress: 'Plot 18, Purbachal New Town, Dhaka',
      notes: 'Deliver before 8:00 AM',
      createdAt: daysAgo(95),
    },
    {
      orderNumber: 'OMG-261012-1088',
      customer: customers[1]._id,
      createdBy: users[1]._id,
      items: [
        { material: materials[2], quantity: 25 },
        { material: materials[7], quantity: 15 },
      ],
      status: 'Delivered',
      shippingAddress: 'Gulshan-2 Commercial Tower Site, Dhaka',
      notes: 'Transit mixer schedule confirmed',
      createdAt: daysAgo(72),
    },
    {
      orderNumber: 'OMG-261028-1120',
      customer: customers[2]._id,
      createdBy: users[1]._id,
      items: [
        { material: materials[5], quantity: 8 },
        { material: materials[13], quantity: 120 },
      ],
      status: 'Delivered',
      shippingAddress: 'Patenga Container Yard, Chattogram',
      notes: 'Crane unloading available at site',
      createdAt: daysAgo(50),
    },
    {
      orderNumber: 'OMG-261103-1154',
      customer: customers[3]._id,
      createdBy: users[1]._id,
      items: [
        { material: materials[15], quantity: 80 },
        { material: materials[16], quantity: 40 },
      ],
      status: 'Dispatched',
      shippingAddress: 'Banani Road 11, Dhaka',
      notes: 'Fragile tile pallets',
      createdAt: daysAgo(28),
    },
    {
      orderNumber: 'OMG-261109-1190',
      customer: customers[4]._id,
      createdBy: users[0]._id,
      items: [
        { material: materials[0], quantity: 350 },
        { material: materials[9], quantity: 600 },
      ],
      status: 'Processing',
      shippingAddress: 'Mawa Approach Highway Lot 3, Munshiganj',
      notes: 'Bulk weighbridge ticket required',
      createdAt: daysAgo(18),
    },
    {
      orderNumber: 'OMG-261114-1215',
      customer: customers[0]._id,
      createdBy: users[2]._id,
      items: [
        { material: materials[4], quantity: 4 },
        { material: materials[11], quantity: 50 },
      ],
      status: 'Confirmed',
      shippingAddress: 'Dhanmondi Road 7, Dhaka',
      notes: 'Phase 2 slab reinforcement',
      createdAt: daysAgo(10),
    },
    {
      orderNumber: 'OMG-261119-1244',
      customer: customers[6]._id,
      createdBy: users[1]._id,
      items: [
        { material: materials[17], quantity: 6 },
        { material: materials[19], quantity: 90 },
      ],
      status: 'Confirmed',
      shippingAddress: 'Konabari Textile Shed 4, Gazipur',
      notes: 'Electrical and formwork batch',
      createdAt: daysAgo(6),
    },
    {
      orderNumber: 'OMG-261124-1271',
      customer: customers[0]._id,
      createdBy: users[2]._id,
      items: [
        { material: materials[1], quantity: 100 },
        { material: materials[21], quantity: 15 },
      ],
      status: 'Pending',
      shippingAddress: 'Uttara Sector 14, Dhaka',
      notes: 'Roof waterproofing & plastering',
      createdAt: daysAgo(2),
    },
    {
      orderNumber: 'OMG-261126-1290',
      customer: customers[7]._id,
      createdBy: users[1]._id,
      items: [{ material: materials[8], quantity: 500 }],
      status: 'Pending',
      shippingAddress: 'Padma Riverfront Embankment, Rajshahi',
      notes: 'Awaiting site engineer confirmation',
      createdAt: daysAgo(1),
    },
    {
      orderNumber: 'OMG-261127-1305',
      customer: customers[8]._id,
      createdBy: users[1]._id,
      items: [{ material: materials[10], quantity: 400 }],
      status: 'Cancelled',
      shippingAddress: 'KDA Avenue, Khulna',
      notes: 'Cancelled due to site schedule change',
      createdAt: daysAgo(1),
    },
  ];

  const customerTotals = new Map();

  for (const spec of seedOrdersSpec) {
    const items = spec.items.map(({ material, quantity }) => ({
      material: material._id,
      name: material.name,
      sku: material.sku,
      unit: material.unit,
      unitPrice: material.unitPrice,
      quantity,
      subtotal: Number((material.unitPrice * quantity).toFixed(2)),
    }));
    const totalAmount = Number(items.reduce((s, i) => s + i.subtotal, 0).toFixed(2));
    const stockDeducted = ['Confirmed', 'Processing', 'Dispatched', 'Delivered'].includes(spec.status);

    await Order.create({
      orderNumber: spec.orderNumber,
      customer: spec.customer,
      createdBy: spec.createdBy,
      items,
      totalAmount,
      status: spec.status,
      stockDeducted,
      shippingAddress: spec.shippingAddress,
      notes: spec.notes,
      statusHistory: [
        {
          status: spec.status,
          changedBy: spec.createdBy,
          changedByUsername: 'seed',
          changedAt: spec.createdAt,
          note: 'Seeded demonstration order',
        },
      ],
      createdAt: spec.createdAt,
      updatedAt: spec.createdAt,
    });

    const cid = String(spec.customer);
    const prev = customerTotals.get(cid) || { totalOrders: 0, totalSpent: 0 };
    prev.totalOrders += 1;
    if (spec.status !== 'Cancelled') {
      prev.totalSpent += totalAmount;
    }
    customerTotals.set(cid, prev);
  }

  for (const [cid, totals] of customerTotals.entries()) {
    await Customer.findByIdAndUpdate(cid, totals);
  }

  // 7. Seed 6 Infrastructure & Construction Projects
  await Project.insertMany([
    {
      code: 'PRJ-DHAKA-01',
      title: 'Purbachal Elevated Expressway Interchange',
      category: 'Bridge & Flyover',
      description:
        'Design and structural concrete supply for a 2.4 km elevated interchange connecting Purbachal New Town with the eastern bypass corridor.',
      location: 'Purbachal Sector 4, Dhaka',
      startDate: daysAgo(240),
      expectedCompletionDate: new Date(now.getTime() + 180 * 24 * 60 * 60 * 1000),
      budget: 185000000,
      projectManager: 'Engr. Tariq Mahmud',
      progress: 68,
      status: 'Ongoing',
      requiredMaterials: [
        { material: materials[0]._id, quantityRequired: 4500 },
        { material: materials[3]._id, quantityRequired: 120 },
        { material: materials[2]._id, quantityRequired: 850 },
      ],
      imageUrl: '/images/projects/bridge.svg',
      isFeatured: true,
    },
    {
      code: 'PRJ-DHAKA-02',
      title: 'Gulshan Monochrome Corporate Tower',
      category: 'Building Construction',
      description:
        '18-story Grade-A commercial headquarters featuring post-tensioned slabs, double-glazed curtain walls, and rainwater harvesting.',
      location: 'Gulshan-2, Dhaka',
      startDate: daysAgo(180),
      expectedCompletionDate: new Date(now.getTime() + 240 * 24 * 60 * 60 * 1000),
      budget: 142000000,
      projectManager: 'Engr. Nusrat Chowdhury',
      progress: 54,
      status: 'Ongoing',
      requiredMaterials: [
        { material: materials[2]._id, quantityRequired: 620 },
        { material: materials[4]._id, quantityRequired: 95 },
        { material: materials[15]._id, quantityRequired: 450 },
      ],
      imageUrl: '/images/projects/tower.svg',
      isFeatured: true,
    },
    {
      code: 'PRJ-CTG-03',
      title: 'Patenga Logistics & Container Terminal',
      category: 'Industrial Facility',
      description:
        'Heavy-duty reinforced concrete pavement, pre-engineered steel warehouses, and stormwater drainage network near Chattogram Port.',
      location: 'Patenga, Chattogram',
      startDate: daysAgo(400),
      expectedCompletionDate: daysAgo(25),
      budget: 98000000,
      projectManager: 'Engr. Mahmudul Hoque',
      progress: 100,
      status: 'Completed',
      requiredMaterials: [
        { material: materials[5]._id, quantityRequired: 60 },
        { material: materials[13]._id, quantityRequired: 800 },
        { material: materials[12]._id, quantityRequired: 180 },
      ],
      imageUrl: '/images/projects/industrial.svg',
      isFeatured: true,
    },
    {
      code: 'PRJ-SYL-04',
      title: 'Sylhet-Tamabil 4-Lane Highway Expansion',
      category: 'Road & Highway',
      description:
        'Widening and asphalt-concrete resurfacing of 14 km regional freight corridor with reinforced box culverts.',
      location: 'Jaintiapur, Sylhet',
      startDate: daysAgo(150),
      expectedCompletionDate: new Date(now.getTime() + 210 * 24 * 60 * 60 * 1000),
      budget: 164000000,
      projectManager: 'Engr. Kamrul Hasan',
      progress: 42,
      status: 'Ongoing',
      requiredMaterials: [
        { material: materials[9]._id, quantityRequired: 18000 },
        { material: materials[8]._id, quantityRequired: 12000 },
        { material: materials[21]._id, quantityRequired: 240 },
      ],
      imageUrl: '/images/projects/highway.svg',
      isFeatured: false,
    },
    {
      code: 'PRJ-GAZ-05',
      title: 'Gazipur Central Water Treatment Plant',
      category: 'Infrastructure Development',
      description:
        'Municipal water filtration basins, underground HDPE distribution mains, and high-capacity pumping station.',
      location: 'Tongi, Gazipur',
      startDate: daysAgo(320),
      expectedCompletionDate: daysAgo(10),
      budget: 76000000,
      projectManager: 'Engr. Shafiqul Islam',
      progress: 100,
      status: 'Completed',
      requiredMaterials: [
        { material: materials[0]._id, quantityRequired: 2200 },
        { material: materials[11]._id, quantityRequired: 320 },
        { material: materials[21]._id, quantityRequired: 150 },
      ],
      imageUrl: '/images/projects/infrastructure.svg',
      isFeatured: false,
    },
    {
      code: 'PRJ-KHL-06',
      title: 'Khulna Riverfront Civic Complex',
      category: 'Building Construction',
      description:
        'Multi-purpose civic convention center and flood-resilient riverfront promenade.',
      location: 'Rupsha, Khulna',
      startDate: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000),
      expectedCompletionDate: new Date(now.getTime() + 420 * 24 * 60 * 60 * 1000),
      budget: 88000000,
      projectManager: 'Engr. Mehedi Hasan',
      progress: 12,
      status: 'Planned',
      requiredMaterials: [
        { material: materials[7]._id, quantityRequired: 250 },
        { material: materials[10]._id, quantityRequired: 4000 },
      ],
      imageUrl: '/images/projects/tower.svg',
      isFeatured: false,
    },
  ]);

  // 8. Seed Stock Transactions
  await StockTransaction.insertMany([
    {
      material: materials[0]._id,
      type: 'IN',
      quantity: 1600,
      previousStock: 0,
      newStock: 1600,
      referenceType: 'Seed',
      reason: 'Initial warehouse stock intake',
      performedBy: users[0]._id,
    },
    {
      material: materials[0]._id,
      type: 'OUT',
      quantity: 200,
      previousStock: 1600,
      newStock: 1400,
      referenceType: 'Order',
      referenceId: 'OMG-261001-1042',
      reason: 'Dispatched for Purbachal Interchange order',
      performedBy: users[1]._id,
    },
    {
      material: materials[3]._id,
      type: 'IN',
      quantity: 90,
      previousStock: 0,
      newStock: 90,
      referenceType: 'Seed',
      reason: 'Initial steel yard allocation',
      performedBy: users[0]._id,
    },
    {
      material: materials[3]._id,
      type: 'OUT',
      quantity: 5,
      previousStock: 90,
      newStock: 85,
      referenceType: 'Order',
      referenceId: 'OMG-261001-1042',
      reason: 'Dispatched for Purbachal Interchange order',
      performedBy: users[1]._id,
    },
  ]);

  // 9. Seed Contact Messages
  await ContactMessage.insertMany([
    {
      name: 'Engr. Arifuzzaman',
      email: 'arif@citydev-demo.bd',
      phone: '+880 1711-998877',
      subject: 'Bulk Quotation for 500W TMT Steel & OPC Cement',
      message: 'We require 40 MT of 16mm TMT bars and 2,000 bags of OPC cement for our Uttara Phase-3 commercial project.',
      status: 'New',
    },
    {
      name: 'Farzana Kabir',
      email: 'farzana@metrobuild-demo.bd',
      phone: '+880 1812-334455',
      subject: 'Ready-Mix Concrete Delivery Schedule',
      message: 'Please share availability for 3500 PSI RMC transit mixers for Friday night slab casting in Banani.',
      status: 'Read',
    },
  ]);

  // 10. Seed Activity Logs
  await ActivityLog.insertMany([
    {
      actor: users[0]._id,
      actorUsername: 'admin',
      action: 'SYSTEM_SEEDED',
      entityType: 'System',
      details: 'Initialized Omega Construction demonstration database',
    },
    {
      actor: users[1]._id,
      actorUsername: 'staff',
      action: 'ORDER_STATUS_UPDATED',
      entityType: 'Order',
      details: 'Order OMG-261103-1154 marked as Dispatched',
    },
  ]);

  return { skipped: false };
}
