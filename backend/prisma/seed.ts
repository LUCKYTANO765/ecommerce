import { PrismaClient, Role, OrderStatus, PaymentStatus, ProductStatus, CouponType } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main(): Promise<void> {
  console.log("Limpiando base de datos...");
  await prisma.wishlist.deleteMany();
  await prisma.review.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.productVariant.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.address.deleteMany();
  await prisma.coupon.deleteMany();
  await prisma.banner.deleteMany();
  await prisma.user.deleteMany();

  console.log("Creando usuarios...");
  const hashedAdmin = await bcrypt.hash("admin123", 12);
  const hashedClient = await bcrypt.hash("client123", 12);

  const admin = await prisma.user.create({
    data: {
      name: "Administrador",
      email: "admin@test.com",
      password: hashedAdmin,
      role: Role.ADMIN,
      phone: "+54 11 1234-5678",
      avatar: "https://picsum.photos/seed/admin/200/200",
    },
  });

  const client = await prisma.user.create({
    data: {
      name: "Cliente Demo",
      email: "client@test.com",
      password: hashedClient,
      role: Role.USER,
      phone: "+54 11 8765-4321",
      avatar: "https://picsum.photos/seed/client/200/200",
    },
  });

  // Direcciones
  const adminAddress = await prisma.address.create({
    data: {
      userId: admin.id,
      name: "Casa",
      street: "Av. Corrientes 1234",
      city: "Buenos Aires",
      state: "CABA",
      zip: "C1043",
      country: "Argentina",
      phone: "+54 11 1234-5678",
      isDefault: true,
    },
  });

  const clientAddress = await prisma.address.create({
    data: {
      userId: client.id,
      name: "Trabajo",
      street: "Av. Santa Fe 5678",
      city: "Buenos Aires",
      state: "CABA",
      zip: "C1425",
      country: "Argentina",
      phone: "+54 11 8765-4321",
      isDefault: true,
    },
  });

  console.log("Creando categorias...");

  // Categorias principales
  const electronica = await prisma.category.create({
    data: { name: "Electrónica", slug: "electronica", image: "https://picsum.photos/seed/electronica/400/300", icon: "laptop", order: 1 },
  });
  const ropa = await prisma.category.create({
    data: { name: "Ropa", slug: "ropa", image: "https://picsum.photos/seed/ropa/400/300", icon: "shirt", order: 2 },
  });
  const hogar = await prisma.category.create({
    data: { name: "Hogar", slug: "hogar", image: "https://picsum.photos/seed/hogar/400/300", icon: "home", order: 3 },
  });
  const deportes = await prisma.category.create({
    data: { name: "Deportes", slug: "deportes", image: "https://picsum.photos/seed/deportes/400/300", icon: "dumbbell", order: 4 },
  });
  const libros = await prisma.category.create({
    data: { name: "Libros", slug: "libros", image: "https://picsum.photos/seed/libros/400/300", icon: "book", order: 5 },
  });
  const belleza = await prisma.category.create({
    data: { name: "Belleza", slug: "belleza", image: "https://picsum.photos/seed/belleza/400/300", icon: "sparkles", order: 6 },
  });
  const juguetes = await prisma.category.create({
    data: { name: "Juguetes", slug: "juguetes", image: "https://picsum.photos/seed/juguetes/400/300", icon: "gamepad", order: 7 },
  });
  const alimentos = await prisma.category.create({
    data: { name: "Alimentos", slug: "alimentos", image: "https://picsum.photos/seed/alimentos/400/300", icon: "utensils", order: 8 },
  });

  // Subcategorias
  const celulares = await prisma.category.create({
    data: { name: "Celulares", slug: "celulares", image: "https://picsum.photos/seed/celulares/400/300", parentId: electronica.id, order: 1 },
  });
  const notebooks = await prisma.category.create({
    data: { name: "Notebooks", slug: "notebooks", image: "https://picsum.photos/seed/notebooks/400/300", parentId: electronica.id, order: 2 },
  });
  const auriculares = await prisma.category.create({
    data: { name: "Auriculares", slug: "auriculares", image: "https://picsum.photos/seed/auriculares/400/300", parentId: electronica.id, order: 3 },
  });
  const remeras = await prisma.category.create({
    data: { name: "Remeras", slug: "remeras", image: "https://picsum.photos/seed/remeras/400/300", parentId: ropa.id, order: 1 },
  });
  const pantalones = await prisma.category.create({
    data: { name: "Pantalones", slug: "pantalones", image: "https://picsum.photos/seed/pantalones/400/300", parentId: ropa.id, order: 2 },
  });
  const zapatillas = await prisma.category.create({
    data: { name: "Zapatillas", slug: "zapatillas", image: "https://picsum.photos/seed/zapatillas/400/300", parentId: ropa.id, order: 3 },
  });
  const muebles = await prisma.category.create({
    data: { name: "Muebles", slug: "muebles", image: "https://picsum.photos/seed/muebles/400/300", parentId: hogar.id, order: 1 },
  });
  const cocina = await prisma.category.create({
    data: { name: "Cocina", slug: "cocina", image: "https://picsum.photos/seed/cocina/400/300", parentId: hogar.id, order: 2 },
  });
  const futbol = await prisma.category.create({
    data: { name: "Fútbol", slug: "futbol", image: "https://picsum.photos/seed/futbol/400/300", parentId: deportes.id, order: 1 },
  });
  const running = await prisma.category.create({
    data: { name: "Running", slug: "running", image: "https://picsum.photos/seed/running/400/300", parentId: deportes.id, order: 2 },
  });

  const allSubcategories = [celulares, notebooks, auriculares, remeras, pantalones, zapatillas, muebles, cocina, futbol, running];
  const allCategories = [electronica, ropa, hogar, deportes, libros, belleza, juguetes, alimentos, ...allSubcategories];

  console.log("Creando productos...");

  interface ProductData {
    name: string;
    description: string;
    price: number;
    comparePrice: number | null;
    stock: number;
    brand: string;
    categoryId: string;
    tags: string[];
    featured: boolean;
    sold: number;
    status: ProductStatus;
  }

  const productData: ProductData[] = [
    { name: "iPhone 15 Pro Max 256GB", description: "El iPhone 15 Pro Max cuenta con el chip A17 Pro, cámara de 48MP con zoom óptico 5x, pantalla Super Retina XDR de 6.7 pulgadas y cuerpo de titanio. Batería de larga duración y carga USB-C.", price: 1299999, comparePrice: 1499999, stock: 25, brand: "Apple", categoryId: celulares.id, tags: ["apple", "iphone", "premium"], featured: true, sold: 142, status: ProductStatus.ACTIVE },
    { name: "Samsung Galaxy S24 Ultra", description: "Samsung Galaxy S24 Ultra con Galaxy AI integrado. Pantalla Dynamic AMOLED 2X de 6.8 pulgadas, procesador Snapdragon 8 Gen 3, cámara de 200MP y S Pen incluido.", price: 1199999, comparePrice: 1350000, stock: 30, brand: "Samsung", categoryId: celulares.id, tags: ["samsung", "galaxy", "android"], featured: true, sold: 98, status: ProductStatus.ACTIVE },
    { name: "Xiaomi 14 Pro", description: "Xiaomi 14 Pro con lentes Leica Summilux. Procesador Snapdragon 8 Gen 3, pantalla LTPO AMOLED de 6.73 pulgadas, 12GB RAM y 256GB almacenamiento.", price: 649999, comparePrice: 749999, stock: 40, brand: "Xiaomi", categoryId: celulares.id, tags: ["xiaomi", "leica", "android"], featured: false, sold: 67, status: ProductStatus.ACTIVE },
    { name: 'MacBook Air M3 15"', description: 'MacBook Air con chip M3, pantalla Liquid Retina de 15.3 pulgadas, 8GB RAM unificada, 256GB SSD. Hasta 18 horas de batería. Diseño ultra delgado y silencioso.', price: 1599999, comparePrice: 1799999, stock: 15, brand: "Apple", categoryId: notebooks.id, tags: ["apple", "macbook", "m3"], featured: true, sold: 55, status: ProductStatus.ACTIVE },
    { name: "ASUS ROG Strix G16 Gaming", description: "Notebook gamer ASUS ROG Strix G16 con Intel Core i9-13980HX, NVIDIA RTX 4070, 16GB DDR5, 1TB SSD NVMe. Pantalla 16 pulgadas 165Hz.", price: 1899999, comparePrice: 2100000, stock: 10, brand: "ASUS", categoryId: notebooks.id, tags: ["asus", "gaming", "rtx"], featured: true, sold: 33, status: ProductStatus.ACTIVE },
    { name: "Lenovo ThinkPad X1 Carbon Gen 11", description: "Lenovo ThinkPad X1 Carbon con Intel Core i7-1365U, 16GB LPDDR5, 512GB SSD. Pantalla 14 pulgadas 2.8K OLED. Ideal para profesionales.", price: 1450000, comparePrice: null, stock: 20, brand: "Lenovo", categoryId: notebooks.id, tags: ["lenovo", "thinkpad", "empresarial"], featured: false, sold: 28, status: ProductStatus.ACTIVE },
    { name: "AirPods Pro 2da Generación USB-C", description: "AirPods Pro con cancelación activa de ruido adaptativa, audio espacial personalizado, driver de bajo Apple y chip H2. Estuche con carga USB-C y altavoz integrado.", price: 349999, comparePrice: 399999, stock: 50, brand: "Apple", categoryId: auriculares.id, tags: ["apple", "airpods", "wireless"], featured: true, sold: 210, status: ProductStatus.ACTIVE },
    { name: "Sony WH-1000XM5", description: "Auriculares over-ear con la mejor cancelación de ruido del mercado. Audio Hi-Res, 30 horas de batería, diseño liviano y plegable. Conexión multipunto.", price: 449999, comparePrice: 499999, stock: 35, brand: "Sony", categoryId: auriculares.id, tags: ["sony", "over-ear", "anc"], featured: false, sold: 87, status: ProductStatus.ACTIVE },
    { name: "JBL Tune 770NC", description: "Auriculares inalámbricos JBL con cancelación de ruido adaptativa, hasta 44 horas de batería, JBL Pure Bass Sound y diseño plegable compacto.", price: 89999, comparePrice: 109999, stock: 80, brand: "JBL", categoryId: auriculares.id, tags: ["jbl", "wireless", "bass"], featured: false, sold: 156, status: ProductStatus.ACTIVE },
    { name: "Remera Nike Dri-FIT Training", description: "Remera de entrenamiento Nike Dri-FIT con tecnología que absorbe el sudor. Corte regular, cuello redondo y confección liviana para máximo confort durante el ejercicio.", price: 34999, comparePrice: 44999, stock: 100, brand: "Nike", categoryId: remeras.id, tags: ["nike", "dri-fit", "training"], featured: false, sold: 320, status: ProductStatus.ACTIVE },
    { name: "Remera Adidas Essentials 3 Tiras", description: "Clásica remera Adidas con las icónicas 3 tiras. Algodón 100% orgánico, corte regular y logo estampado en el pecho. Disponible en múltiples colores.", price: 29999, comparePrice: 37999, stock: 120, brand: "Adidas", categoryId: remeras.id, tags: ["adidas", "algodon", "clasica"], featured: false, sold: 445, status: ProductStatus.ACTIVE },
    { name: "Jean Levi's 501 Original", description: "El jean original de Levi's. Corte recto clásico, cierre con botones, denim 100% algodón. Un ícono de la moda desde 1873.", price: 79999, comparePrice: 94999, stock: 60, brand: "Levi's", categoryId: pantalones.id, tags: ["levis", "501", "denim"], featured: true, sold: 189, status: ProductStatus.ACTIVE },
    { name: "Pantalón Jogger Under Armour", description: "Jogger Under Armour Sportstyle con tejido ligero de french terry, cintura elástica con cordón, bolsillos laterales y puños acanalados.", price: 54999, comparePrice: 64999, stock: 75, brand: "Under Armour", categoryId: pantalones.id, tags: ["under-armour", "jogger", "sportstyle"], featured: false, sold: 134, status: ProductStatus.ACTIVE },
    { name: "Nike Air Max 90", description: "Las legendarias Nike Air Max 90 con la icónica unidad Air visible. Upper de malla y cuero, suela Waffle para tracción y estilo retro-moderno.", price: 159999, comparePrice: 189999, stock: 45, brand: "Nike", categoryId: zapatillas.id, tags: ["nike", "air-max", "retro"], featured: true, sold: 267, status: ProductStatus.ACTIVE },
    { name: "Adidas Ultraboost Light", description: "Las Adidas Ultraboost Light son las más livianas de la familia Ultraboost. Boost LIGHT con 30% menos de peso, upper Primeknit+ y Continental Rubber.", price: 179999, comparePrice: 209999, stock: 35, brand: "Adidas", categoryId: zapatillas.id, tags: ["adidas", "ultraboost", "running"], featured: true, sold: 198, status: ProductStatus.ACTIVE },
    { name: "New Balance 574 Classic", description: "Las New Balance 574 combinan estilo retro y comodidad moderna. Upper de ante y malla, entresuela ENCAP para estabilidad y amortiguación.", price: 129999, comparePrice: null, stock: 55, brand: "New Balance", categoryId: zapatillas.id, tags: ["new-balance", "574", "retro"], featured: false, sold: 156, status: ProductStatus.ACTIVE },
    { name: "Sillón Nórdico 3 Cuerpos", description: "Sillón estilo nórdico de 3 cuerpos con estructura de madera de eucalipto, almohadones de poliuretano de alta densidad y tapizado en lino premium.", price: 459999, comparePrice: 549999, stock: 8, brand: "DeCasa", categoryId: muebles.id, tags: ["nordico", "sillon", "living"], featured: true, sold: 23, status: ProductStatus.ACTIVE },
    { name: "Mesa de Comedor Industrial", description: "Mesa estilo industrial con tapa de madera maciza de paraíso y patas de hierro en ángulo. 180x90cm. Acabado natural con laca mate.", price: 289999, comparePrice: 339999, stock: 12, brand: "DeCasa", categoryId: muebles.id, tags: ["industrial", "mesa", "madera"], featured: false, sold: 15, status: ProductStatus.ACTIVE },
    { name: "Escritorio Gamer con LED RGB", description: "Escritorio gamer con iluminación LED RGB programable, superficie de fibra de carbono, soporte para monitor, organizador de cables y portavasos.", price: 199999, comparePrice: 249999, stock: 20, brand: "GameDesk", categoryId: muebles.id, tags: ["gamer", "escritorio", "rgb"], featured: false, sold: 45, status: ProductStatus.ACTIVE },
    { name: "Cafetera Nespresso Vertuo Next", description: "Cafetera Nespresso Vertuo Next con tecnología Centrifusion para café espresso y lungo. Incluye 12 cápsulas de degustación y jarra espumadora de leche.", price: 189999, comparePrice: 219999, stock: 25, brand: "Nespresso", categoryId: cocina.id, tags: ["nespresso", "cafe", "capsulas"], featured: true, sold: 89, status: ProductStatus.ACTIVE },
    { name: "Air Fryer Philips XXL 7.3L", description: "Freidora de aire Philips XXL con capacidad de 7.3 litros. Tecnología Rapid Air, pantalla táctil digital, 5 programas preestablecidos y bandeja antiadherente.", price: 249999, comparePrice: 299999, stock: 30, brand: "Philips", categoryId: cocina.id, tags: ["airfryer", "philips", "cocina"], featured: true, sold: 176, status: ProductStatus.ACTIVE },
    { name: "Set de Cuchillos Tramontina x12", description: "Set profesional de 12 cuchillos Tramontina con hoja de acero inoxidable, mangos ergonómicos y taco de madera. Incluye chaira y tijera de cocina.", price: 59999, comparePrice: 74999, stock: 40, brand: "Tramontina", categoryId: cocina.id, tags: ["tramontina", "cuchillos", "cocina"], featured: false, sold: 234, status: ProductStatus.ACTIVE },
    { name: "Pelota de Fútbol adidas UCL Pro", description: "Pelota oficial de la UEFA Champions League. Construcción termosellada, paneles sin costuras y gráficos holográficos. Aprobada por FIFA Quality Pro.", price: 79999, comparePrice: 94999, stock: 50, brand: "Adidas", categoryId: futbol.id, tags: ["adidas", "champions", "pelota"], featured: false, sold: 78, status: ProductStatus.ACTIVE },
    { name: "Botines Nike Mercurial Vapor 15", description: "Botines de fútbol Nike Mercurial Vapor 15 Elite FG con placa de fibra de carbono, textura All Conditions Control y suela para césped natural.", price: 219999, comparePrice: 259999, stock: 20, brand: "Nike", categoryId: futbol.id, tags: ["nike", "mercurial", "botines"], featured: true, sold: 67, status: ProductStatus.ACTIVE },
    { name: "Zapatillas Running Asics Gel-Nimbus 26", description: "Zapatillas de running premium Asics Gel-Nimbus 26 con amortiguación PureGEL, espuma FF BLAST PLUS ECO y upper engineered mesh para máximo confort.", price: 199999, comparePrice: 234999, stock: 25, brand: "Asics", categoryId: running.id, tags: ["asics", "running", "gel"], featured: false, sold: 89, status: ProductStatus.ACTIVE },
    { name: "Garmin Forerunner 265", description: "Reloj GPS para running con pantalla AMOLED, métricas avanzadas de entrenamiento, body battery, VO2 Max y hasta 13 días de batería en modo smartwatch.", price: 549999, comparePrice: 599999, stock: 15, brand: "Garmin", categoryId: running.id, tags: ["garmin", "gps", "smartwatch"], featured: true, sold: 34, status: ProductStatus.ACTIVE },
    { name: "Cien Años de Soledad - Gabriel García Márquez", description: "La obra maestra del realismo mágico. Edición conmemorativa de la RAE con ilustraciones exclusivas. Tapa dura, 496 páginas.", price: 14999, comparePrice: null, stock: 100, brand: "Sudamericana", categoryId: libros.id, tags: ["garcia-marquez", "clasico", "realismo-magico"], featured: true, sold: 567, status: ProductStatus.ACTIVE },
    { name: "El Principito - Antoine de Saint-Exupéry", description: "Edición especial ilustrada a color de El Principito. Traducción revisada al español, incluye acuarelas originales del autor. Tapa dura.", price: 9999, comparePrice: 12999, stock: 200, brand: "Salamandra", categoryId: libros.id, tags: ["clasico", "infantil", "ilustrado"], featured: false, sold: 890, status: ProductStatus.ACTIVE },
    { name: "Hábitos Atómicos - James Clear", description: "Bestseller mundial sobre la ciencia de los hábitos. Estrategias prácticas para formar buenos hábitos, romper los malos y dominar los comportamientos.", price: 12999, comparePrice: 15999, stock: 150, brand: "Paidós", categoryId: libros.id, tags: ["autoayuda", "habitos", "bestseller"], featured: false, sold: 456, status: ProductStatus.ACTIVE },
    { name: "Sapiens - Yuval Noah Harari", description: "De animales a dioses: una breve historia de la humanidad. Yuval Noah Harari recorre la historia de nuestra especie en esta obra fascinante.", price: 13999, comparePrice: null, stock: 120, brand: "Debate", categoryId: libros.id, tags: ["historia", "humanidad", "bestseller"], featured: false, sold: 345, status: ProductStatus.ACTIVE },
    { name: "Sérum Facial Vitamina C La Roche-Posay", description: "Sérum antioxidante Pure Vitamin C10 de La Roche-Posay. Concentrado de vitamina C pura al 10%, ácido salicílico y neurosensine. 30ml.", price: 39999, comparePrice: 47999, stock: 60, brand: "La Roche-Posay", categoryId: belleza.id, tags: ["serum", "vitamina-c", "skincare"], featured: true, sold: 234, status: ProductStatus.ACTIVE },
    { name: "Protector Solar Isdin Fusion Water SPF50+", description: "Fotoprotector facial ultraligero de textura acuosa. SPF 50+, resistente al agua, no comedogénico. Protección UVA/UVB con acabado invisible.", price: 29999, comparePrice: 34999, stock: 80, brand: "Isdin", categoryId: belleza.id, tags: ["protector-solar", "isdin", "skincare"], featured: false, sold: 456, status: ProductStatus.ACTIVE },
    { name: "Paleta de Sombras Urban Decay Naked 3", description: "Paleta icónica Naked 3 con 12 tonos rosados y neutros. Texturas mate, satinadas y brillantes. Incluye pincel de doble punta. Edición limitada.", price: 54999, comparePrice: 64999, stock: 35, brand: "Urban Decay", categoryId: belleza.id, tags: ["maquillaje", "sombras", "naked"], featured: false, sold: 189, status: ProductStatus.ACTIVE },
    { name: "Perfume Dior Sauvage EDT 100ml", description: "Fragancia masculina icónica de Dior. Notas de bergamota de Calabria y Ambroxan. Fresco, especiado y magnético. Eau de Toilette 100ml.", price: 149999, comparePrice: 179999, stock: 25, brand: "Dior", categoryId: belleza.id, tags: ["perfume", "dior", "masculino"], featured: true, sold: 123, status: ProductStatus.ACTIVE },
    { name: "LEGO Technic Ferrari Daytona SP3", description: "Set LEGO Technic del Ferrari Daytona SP3 con 3778 piezas. Motor V12 funcional, puertas mariposa y dirección. Para mayores de 18 años.", price: 399999, comparePrice: 449999, stock: 8, brand: "LEGO", categoryId: juguetes.id, tags: ["lego", "technic", "ferrari"], featured: true, sold: 12, status: ProductStatus.ACTIVE },
    { name: "PlayStation 5 Slim", description: "Consola PlayStation 5 Slim con lector de disco. SSD de 1TB, ray tracing, audio 3D Tempest, feedback háptico. Incluye control DualSense.", price: 799999, comparePrice: 899999, stock: 15, brand: "Sony", categoryId: juguetes.id, tags: ["ps5", "sony", "consola"], featured: true, sold: 89, status: ProductStatus.ACTIVE },
    { name: "Nintendo Switch OLED", description: "Nintendo Switch modelo OLED con pantalla de 7 pulgadas OLED, soporte ajustable ancho, dock con puerto LAN, 64GB almacenamiento interno.", price: 499999, comparePrice: 549999, stock: 20, brand: "Nintendo", categoryId: juguetes.id, tags: ["nintendo", "switch", "oled"], featured: true, sold: 156, status: ProductStatus.ACTIVE },
    { name: "Monopoly Edición Argentina", description: "El clásico juego de mesa Monopoly con propiedades argentinas. Incluye billetes, propiedades, casas, hoteles y dados. Para 2-6 jugadores.", price: 24999, comparePrice: 29999, stock: 50, brand: "Hasbro", categoryId: juguetes.id, tags: ["monopoly", "mesa", "familia"], featured: false, sold: 234, status: ProductStatus.ACTIVE },
    { name: "Drone DJI Mini 4 Pro", description: "Drone ultracompacto DJI Mini 4 Pro con cámara 4K HDR, detección omnidireccional de obstáculos, 34 min de vuelo y transmisión OcuSync 4.", price: 899999, comparePrice: 999999, stock: 10, brand: "DJI", categoryId: electronica.id, tags: ["dji", "drone", "4k"], featured: true, sold: 23, status: ProductStatus.ACTIVE },
    { name: 'Smart TV Samsung 55" 4K QLED', description: 'Smart TV Samsung QLED 4K de 55 pulgadas con procesador Neural Quantum 4K, Tizen OS, Dolby Atmos, modo gaming 120Hz y diseño AirSlim.', price: 699999, comparePrice: 849999, stock: 18, brand: "Samsung", categoryId: electronica.id, tags: ["samsung", "tv", "qled"], featured: true, sold: 67, status: ProductStatus.ACTIVE },
    { name: "Café en Grano Colombia 1kg", description: "Café de origen Colombia, 100% arábica, tostado medio. Notas de caramelo, frutos rojos y chocolate. Ideal para espresso y filtrado.", price: 8999, comparePrice: null, stock: 200, brand: "Café Martínez", categoryId: alimentos.id, tags: ["cafe", "colombia", "arabica"], featured: false, sold: 567, status: ProductStatus.ACTIVE },
    { name: "Aceite de Oliva Extra Virgen 500ml", description: "Aceite de oliva extra virgen de primera prensada en frío. Acidez menor a 0.5%. Producido en Mendoza, Argentina. Botella de vidrio oscuro.", price: 5999, comparePrice: 7499, stock: 150, brand: "Zuelo", categoryId: alimentos.id, tags: ["aceite", "oliva", "premium"], featured: false, sold: 345, status: ProductStatus.ACTIVE },
    { name: "Yerba Mate Playadito 1kg", description: "Yerba mate elaborada con palo, estacionamiento natural de 12 meses. Sabor suave y equilibrado. La preferida de los argentinos.", price: 3499, comparePrice: null, stock: 300, brand: "Playadito", categoryId: alimentos.id, tags: ["yerba", "mate", "argentina"], featured: false, sold: 1234, status: ProductStatus.ACTIVE },
    { name: "Dulce de Leche Havanna 450g", description: "Dulce de leche premium Havanna, elaborado con leche de tambo seleccionada. Textura cremosa y sabor auténtico. Ideal para postres y alfajores.", price: 2999, comparePrice: null, stock: 250, brand: "Havanna", categoryId: alimentos.id, tags: ["dulce-de-leche", "havanna", "argentino"], featured: false, sold: 890, status: ProductStatus.ACTIVE },
    { name: "Vino Malbec Catena Zapata 750ml", description: "Malbec Catena Zapata cosecha seleccionada de viñedos de altura en Mendoza. Notas de ciruela madura, violetas y especias. 14% vol.", price: 12999, comparePrice: 15999, stock: 80, brand: "Catena Zapata", categoryId: alimentos.id, tags: ["vino", "malbec", "mendoza"], featured: true, sold: 234, status: ProductStatus.ACTIVE },
    { name: "Mate Imperial con Virola de Alpaca", description: "Mate de calabaza imperial tallado a mano con virola y bombilla de alpaca. Curado y listo para usar. Artesanía argentina.", price: 19999, comparePrice: 24999, stock: 40, brand: "El Matero", categoryId: alimentos.id, tags: ["mate", "artesanal", "alpaca"], featured: false, sold: 156, status: ProductStatus.ACTIVE },
    { name: "Creatina Monohidrato 300g", description: "Creatina monohidrato micronizada de alta pureza (99.9%). Sin sabor, fácil disolución. Mejora rendimiento deportivo y fuerza muscular.", price: 19999, comparePrice: 24999, stock: 90, brand: "Star Nutrition", categoryId: deportes.id, tags: ["creatina", "suplemento", "fitness"], featured: false, sold: 567, status: ProductStatus.ACTIVE },
    { name: "Colchoneta Yoga TPE 6mm", description: "Colchoneta de yoga premium de TPE ecológico, 6mm de grosor, antideslizante por ambas caras. Incluye correa de transporte. 183x61cm.", price: 14999, comparePrice: 19999, stock: 60, brand: "Yoga Design", categoryId: deportes.id, tags: ["yoga", "colchoneta", "fitness"], featured: false, sold: 234, status: ProductStatus.ACTIVE },
  ];

  const products = [];
  for (let i = 0; i < productData.length; i++) {
    const p = productData[i];
    const slug = p.name
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    const product = await prisma.product.create({
      data: {
        name: p.name,
        slug: slug,
        description: p.description,
        price: p.price,
        comparePrice: p.comparePrice,
        images: [
          `https://picsum.photos/seed/prod${i + 1}a/600/600`,
          `https://picsum.photos/seed/prod${i + 1}b/600/600`,
          `https://picsum.photos/seed/prod${i + 1}c/600/600`,
        ],
        stock: p.stock,
        sku: `SKU-${String(i + 1).padStart(5, "0")}`,
        brand: p.brand,
        categoryId: p.categoryId,
        tags: p.tags,
        status: p.status,
        featured: p.featured,
        sold: p.sold,
      },
    });
    products.push(product);
  }

  // Variantes para algunos productos
  console.log("Creando variantes de productos...");
  // Variantes de color para iPhone
  await prisma.productVariant.createMany({
    data: [
      { productId: products[0].id, name: "Color", options: { color: "Titanio Natural" }, stock: 10, sku: "SKU-00001-NAT" },
      { productId: products[0].id, name: "Color", options: { color: "Titanio Azul" }, stock: 8, sku: "SKU-00001-AZU" },
      { productId: products[0].id, name: "Color", options: { color: "Titanio Negro" }, stock: 7, sku: "SKU-00001-NEG" },
    ],
  });

  // Tallas para remeras
  await prisma.productVariant.createMany({
    data: [
      { productId: products[9].id, name: "Talla", options: { talla: "S" }, stock: 25, sku: "SKU-00010-S" },
      { productId: products[9].id, name: "Talla", options: { talla: "M" }, stock: 30, sku: "SKU-00010-M" },
      { productId: products[9].id, name: "Talla", options: { talla: "L" }, stock: 25, sku: "SKU-00010-L" },
      { productId: products[9].id, name: "Talla", options: { talla: "XL" }, stock: 20, sku: "SKU-00010-XL" },
    ],
  });

  // Tallas para zapatillas
  await prisma.productVariant.createMany({
    data: [
      { productId: products[13].id, name: "Talle", options: { talle: "40" }, stock: 10, sku: "SKU-00014-40" },
      { productId: products[13].id, name: "Talle", options: { talle: "41" }, stock: 12, sku: "SKU-00014-41" },
      { productId: products[13].id, name: "Talle", options: { talle: "42" }, stock: 10, sku: "SKU-00014-42" },
      { productId: products[13].id, name: "Talle", options: { talle: "43" }, stock: 8, sku: "SKU-00014-43" },
      { productId: products[13].id, name: "Talle", options: { talle: "44" }, stock: 5, sku: "SKU-00014-44" },
    ],
  });

  console.log("Creando cupones...");
  const coupons = await Promise.all([
    prisma.coupon.create({
      data: { code: "WELCOME10", type: CouponType.PERCENTAGE, value: 10, minOrder: 10000, maxUses: 1000, usedCount: 45, active: true, expiresAt: new Date("2027-12-31") },
    }),
    prisma.coupon.create({
      data: { code: "SUMMER20", type: CouponType.PERCENTAGE, value: 20, minOrder: 50000, maxUses: 500, usedCount: 120, active: true, expiresAt: new Date("2027-03-31") },
    }),
    prisma.coupon.create({
      data: { code: "ENVIOGRATIS", type: CouponType.FIXED, value: 15000, minOrder: 30000, maxUses: 200, usedCount: 67, active: true, expiresAt: new Date("2027-06-30") },
    }),
    prisma.coupon.create({
      data: { code: "PRIMERA50", type: CouponType.PERCENTAGE, value: 50, minOrder: 5000, maxUses: 100, usedCount: 23, active: true, expiresAt: new Date("2027-01-31") },
    }),
    prisma.coupon.create({
      data: { code: "DESCUENTO5000", type: CouponType.FIXED, value: 5000, minOrder: 20000, maxUses: null, usedCount: 89, active: true, expiresAt: null },
    }),
  ]);

  console.log("Creando ordenes...");
  const orderStatuses: OrderStatus[] = [
    OrderStatus.DELIVERED,
    OrderStatus.SHIPPED,
    OrderStatus.PROCESSING,
    OrderStatus.CONFIRMED,
    OrderStatus.PENDING,
    OrderStatus.CANCELLED,
    OrderStatus.DELIVERED,
    OrderStatus.DELIVERED,
    OrderStatus.REFUNDED,
    OrderStatus.SHIPPED,
  ];
  const paymentStatuses: PaymentStatus[] = [
    PaymentStatus.PAID,
    PaymentStatus.PAID,
    PaymentStatus.PAID,
    PaymentStatus.PAID,
    PaymentStatus.PENDING,
    PaymentStatus.REFUNDED,
    PaymentStatus.PAID,
    PaymentStatus.PAID,
    PaymentStatus.REFUNDED,
    PaymentStatus.PAID,
  ];

  for (let i = 0; i < 10; i++) {
    const userId = i % 3 === 0 ? admin.id : client.id;
    const addressId = i % 3 === 0 ? adminAddress.id : clientAddress.id;
    const numItems = Math.floor(Math.random() * 3) + 1;
    const selectedProducts = [];
    for (let j = 0; j < numItems; j++) {
      const idx = (i * 3 + j) % products.length;
      selectedProducts.push(products[idx]);
    }

    const subtotal = selectedProducts.reduce((sum, p) => sum + p.price, 0);
    const discount = i === 0 ? subtotal * 0.1 : 0;
    const shipping = subtotal > 50000 ? 0 : 5999;
    const total = subtotal - discount + shipping;

    await prisma.order.create({
      data: {
        userId,
        status: orderStatuses[i],
        paymentStatus: paymentStatuses[i],
        paymentMethod: i % 2 === 0 ? "stripe" : "mercadopago",
        paymentId: `PAY-${String(i + 1).padStart(6, "0")}`,
        subtotal,
        discount,
        shipping,
        total,
        trackingCode: orderStatuses[i] === OrderStatus.SHIPPED || orderStatuses[i] === OrderStatus.DELIVERED ? `TRK-${String(Math.floor(Math.random() * 999999)).padStart(6, "0")}` : null,
        addressId,
        couponId: i === 0 ? coupons[0].id : null,
        notes: i === 4 ? "Por favor enviar en caja sin logo" : null,
        items: {
          create: selectedProducts.map((p) => ({
            productId: p.id,
            quantity: Math.floor(Math.random() * 2) + 1,
            price: p.price,
          })),
        },
      },
    });
  }

  console.log("Creando reviews...");
  const reviewData = [
    { productId: products[0].id, userId: client.id, rating: 5, comment: "Excelente celular, la cámara es impresionante y la batería dura todo el día.", verified: true },
    { productId: products[3].id, userId: client.id, rating: 5, comment: "La mejor notebook que tuve. Ultra liviana y rapidísima con el chip M3.", verified: true },
    { productId: products[6].id, userId: client.id, rating: 4, comment: "Muy buen sonido y cancelación de ruido. El estuche es práctico.", verified: true },
    { productId: products[11].id, userId: admin.id, rating: 5, comment: "Calidad Levi's de toda la vida. Talle perfecto.", verified: true },
    { productId: products[13].id, userId: admin.id, rating: 4, comment: "Comodísimas, las uso todos los días. El Air Max no falla.", verified: true },
    { productId: products[19].id, userId: client.id, rating: 5, comment: "Hace un café espectacular. Las cápsulas son fáciles de conseguir.", verified: true },
    { productId: products[20].id, userId: admin.id, rating: 5, comment: "Cocina todo sin aceite y queda crujiente. La mejor compra que hice.", verified: true },
    { productId: products[26].id, userId: client.id, rating: 5, comment: "Una obra maestra que hay que leer al menos una vez en la vida.", verified: false },
    { productId: products[34].id, userId: admin.id, rating: 5, comment: "El set de LEGO más impresionante. Tardé 3 fines de semana armándolo.", verified: true },
    { productId: products[35].id, userId: client.id, rating: 4, comment: "Increíble consola, los juegos se ven espectaculares. Recomendada.", verified: true },
    { productId: products[30].id, userId: admin.id, rating: 5, comment: "Excelente sérum, se nota la diferencia en pocas semanas.", verified: true },
    { productId: products[44].id, userId: client.id, rating: 4, comment: "Buen malbec para el precio. Ideal para asados.", verified: false },
  ];

  for (const r of reviewData) {
    await prisma.review.create({
      data: {
        productId: r.productId,
        userId: r.userId,
        rating: r.rating,
        comment: r.comment,
        images: [],
        verified: r.verified,
      },
    });
  }

  console.log("Creando wishlist...");
  const wishlistData = [
    { userId: client.id, productId: products[0].id },
    { userId: client.id, productId: products[4].id },
    { userId: client.id, productId: products[17].id },
    { userId: client.id, productId: products[34].id },
    { userId: client.id, productId: products[39].id },
    { userId: admin.id, productId: products[13].id },
    { userId: admin.id, productId: products[25].id },
  ];

  for (const w of wishlistData) {
    await prisma.wishlist.create({ data: w });
  }

  console.log("Creando banners...");
  await prisma.banner.createMany({
    data: [
      {
        image: "https://picsum.photos/seed/banner1/1920/600",
        link: "/categoria/electronica",
        title: "Ofertas en Electrónica",
        subtitle: "Hasta 40% de descuento en celulares y notebooks",
        position: 1,
        active: true,
      },
      {
        image: "https://picsum.photos/seed/banner2/1920/600",
        link: "/categoria/ropa",
        title: "Nueva Temporada",
        subtitle: "Descubrí las últimas tendencias en moda",
        position: 2,
        active: true,
      },
      {
        image: "https://picsum.photos/seed/banner3/1920/600",
        link: "/cupones",
        title: "Cupón WELCOME10",
        subtitle: "10% de descuento en tu primera compra",
        position: 3,
        active: true,
      },
    ],
  });

  console.log("Seed completado exitosamente!");
  console.log(`  - ${productData.length} productos creados`);
  console.log(`  - ${allCategories.length} categorías creadas`);
  console.log(`  - 2 usuarios creados (admin@test.com / client@test.com)`);
  console.log(`  - 10 órdenes creadas`);
  console.log(`  - 5 cupones creados`);
  console.log(`  - 3 banners creados`);
  console.log(`  - ${reviewData.length} reviews creadas`);
  console.log(`  - ${wishlistData.length} items en wishlist`);
}

main()
  .catch((e: unknown) => {
    console.error("Error en el seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
