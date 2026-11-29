export type PictureSize = 512 | 1024 | 2048 | 4096;

export interface WaterRegion {
  /** Top edge as a fraction of the picture's height (0..1) */
  top: number;
  /** Half-width at the top edge as a fraction of the picture's width */
  halfWidth: number;
  /** Additional half-width widening toward the bottom edge */
  widen: number;
}

export interface AerisPicture {
  index: number;
  id: number;
  title: string;
  description: string;
  chapter: string;
  url4096: string;
  water: WaterRegion | null;
}

const QUALITY_BY_SIZE: Record<PictureSize, number> = {
  512: 72,
  1024: 80,
  2048: 78,
  4096: 74,
};

export function getPictureUrl(picture: AerisPicture, size: PictureSize): string {
  const q = QUALITY_BY_SIZE[size];
  return picture.url4096.replace(/&w=4096&q=74$/, `&w=${size}&q=${q}`);
}

export const TOTAL_PICTURES = 33;

export const PICTURES: AerisPicture[] = [
  {
    index: 0,
    id: 1,
    title: 'Open Water',
    description: 'Open sea at golden hour, a city tiny on a dead-level horizon',
    chapter: 'The Crossing',
    url4096:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103446_39e5a1bc-2fa3-48d5-aca2-a97e1a815f3c.c4e94cc146d2bd7587499732b90e3a48c6e6bf4eda81f4b94c1fbc11d1091133.png&w=4096&q=74',
    water: { top: 0.59, halfWidth: 1.0, widen: 0.0 },
  },
  {
    index: 1,
    id: 2,
    title: 'The Bay',
    description: 'The bay: the skyline as a band across the middle, the tall tower in its centre',
    chapter: 'The Crossing',
    url4096:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103440_b28d0ac0-0910-4f65-b668-d4bead225635.ae3366e27f4bd0f5691e803b2db940b2de607c9ef66debcc00a132d3439c68eb.png&w=4096&q=74',
    water: { top: 0.675, halfWidth: 1.0, widen: 0.0 },
  },
  {
    index: 2,
    id: 3,
    title: 'The Waterfront',
    description: 'The waterfront, the slender AERIS tower standing above everything else',
    chapter: 'AERIS Tower',
    url4096:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103431_99a9afa1-01cb-4840-aad7-826a42cbdca4.8d2575e36404ef67ab4c740df8fab43a4ab592e17fa60c5f0c61754a92151584.png&w=4096&q=74',
    water: { top: 0.835, halfWidth: 1.0, widen: 0.0 },
  },
  {
    index: 3,
    id: 4,
    title: 'AERIS Tower',
    description: 'The upper half of the tower, its rooftop terrace at the top',
    chapter: 'AERIS Tower',
    url4096:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103423_26f27d31-ec6d-43d8-9693-74718fc3dc21.c0e8028a5e1a7932c7d5716afd6e325b214bf37e613ee9d7f902fdcbb1804e27.png&w=4096&q=74',
    water: null,
  },
  {
    index: 4,
    id: 5,
    title: 'The Crown',
    description: "Drone view of the whole rooftop terrace: pool, glass pavilion, the tower's top floors below",
    chapter: 'Sky Penthouse',
    url4096:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103415_609887b7-dde0-4583-a14b-ba58b7be63c7.449711641320bf42bdb79b0f42f47568b22911a3dcf154028de8af86e34eb3ae.png&w=4096&q=74',
    water: null,
  },
  {
    index: 5,
    id: 6,
    title: 'Infinity Pool',
    description: 'The rooftop infinity pool running to a glass penthouse pavilion, decks, loungers, the city far below',
    chapter: 'Sky Penthouse',
    url4096:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103409_1673393f-ca7b-43a8-9cc5-d94b67b36524.f72ce73207e157336b216f5620f437129ee5502d0bc4f8f82c28ac20f49ba471.png&w=4096&q=74',
    water: { top: 0.735, halfWidth: 0.24, widen: 1.05 },
  },
  {
    index: 6,
    id: 7,
    title: 'Pool Pavilion',
    description: "The pavilion's open glass doorway, the sky lounge inside",
    chapter: 'Sky Penthouse',
    url4096:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_102504_9eb4d1f7-b5ce-4c86-b953-9b9d9f4c1b26.0bdd8a1a3b8a34791211c38c9187ba9813ba6709dd31009cb92053db315871e8.png&w=4096&q=74',
    water: null,
  },
  {
    index: 7,
    id: 8,
    title: 'Sky Lounge',
    description: 'The penthouse sky lounge: two cream sofas, stone table, city through the side windows',
    chapter: 'Sky Penthouse',
    url4096:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103401_c60a4fd1-b56c-4e70-b4ec-8f8d10eb5e78.6ba8af55c6b59d1142294bddb1b26efc7ab3b08b08db4339f8a65038553bf88e.png&w=4096&q=74',
    water: null,
  },
  {
    index: 8,
    id: 9,
    title: 'Travertine Portal',
    description: "A travertine portal in the lounge's end wall, the dining room through it",
    chapter: 'Sky Penthouse',
    url4096:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103353_3d928954-7c51-4e5b-b69c-53a088732844.9291bd559803c3f14e9454d749180306ef620f1a8ecdb260d2c3c201a1647d3f.png&w=4096&q=74',
    water: null,
  },
  {
    index: 9,
    id: 10,
    title: 'Dining Room',
    description: 'The dining room: long stone table, glass pendants, sunset city through the glass wall',
    chapter: 'Sky Penthouse',
    url4096:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103346_2f9425fe-8f9f-4fcc-92c8-ff52e32a0fc5.b2d601c7813d50e33abe2983722ed2d3db7855a5495cd29c62c7b30975826580.png&w=4096&q=74',
    water: null,
  },
  {
    index: 10,
    id: 11,
    title: 'Bronze Doors',
    description: 'Bronze-framed glass double doors, the gallery corridor through them',
    chapter: 'Sky Penthouse',
    url4096:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103341_d3c9bbae-afb7-4858-9d45-0d2966f5a494.77e889da7fa02ef020ce490799f7c168d77b41a7539742dfbf83355dbeee3329.png&w=4096&q=74',
    water: null,
  },
  {
    index: 11,
    id: 12,
    title: 'The Gallery',
    description: 'The gallery corridor: wood panelling, textured stone, sculptures in lit niches',
    chapter: 'Sky Penthouse',
    url4096:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103334_00750ec4-99ed-4b5e-a538-550060a67502.041b258acf4a373dfbe53c5ac44a654dcd80383d29c7939abf345519b40901ad.png&w=4096&q=74',
    water: null,
  },
  {
    index: 12,
    id: 13,
    title: 'Library Door',
    description: 'A stone-framed doorway at the end of the gallery, the library through it',
    chapter: 'Sky Penthouse',
    url4096:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103328_5a5f7ff9-f244-4e6d-9875-728ec5388c05.0cb20612a8c336cb197200088b1c3589f7fb6b522fa6355201a35a5516983d1f.png&w=4096&q=74',
    water: null,
  },
  {
    index: 13,
    id: 14,
    title: 'The Library',
    description: 'The library: walnut shelves floor to ceiling, rolling ladder, two sofas',
    chapter: 'Sky Penthouse',
    url4096:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103321_c14b5a5c-82b6-48a0-89d6-7f84708e7e04.aa8d0acc27b9dae373c13c542bed30a5aaaa5b69332244d10208d0fc60c47c49.png&w=4096&q=74',
    water: null,
  },
  {
    index: 14,
    id: 15,
    title: 'Suite Door',
    description: 'A walnut doorway between bookshelves, the bedroom suite through it',
    chapter: 'Sky Penthouse',
    url4096:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103315_e3640c3e-4a2e-4e6f-8254-16efdc1ff463.8716d8af271b7f31ae7de1345b2a7df5c90defc08410746e44b3bab85ce1bab1.png&w=4096&q=74',
    water: null,
  },
  {
    index: 15,
    id: 16,
    title: 'Primary Suite',
    description: 'The primary suite: walnut panelling, low bed, lounge chair, open balcony doorway',
    chapter: 'Sky Penthouse',
    url4096:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103307_a41621af-980c-4180-9232-e2fd9e3119e0.ed3c1bda28948abd99586c0602520bb8ad8cb91ae00aa2bba1f0ee631ba086dd.png&w=4096&q=74',
    water: null,
  },
  {
    index: 16,
    id: 17,
    title: 'The Balcony',
    description: 'The balcony doorway with sheer linen curtains, the valley beyond',
    chapter: 'The Valley',
    url4096:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103302_3256e3b1-c800-4a6c-95ad-eacaedc5b44b.6156a6d7066f14ce859f11559ab80dda1ee8d3b7ddbda19f96d7a60076e9e765.png&w=4096&q=74',
    water: null,
  },
  {
    index: 17,
    id: 18,
    title: 'The Valley',
    description: "A wide valley at golden hour: hills, vineyards, a river bend, a town's rooftops",
    chapter: 'The Valley',
    url4096:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103255_4a21f703-5572-4505-aaba-5ab6333c00d9.27ef53e9b4199e349b17d9325b049ee646599e1fd6fa536185a6e09107a7c32a.png&w=4096&q=74',
    water: null,
  },
  {
    index: 18,
    id: 19,
    title: 'The Hills',
    description: 'Rolling hills, the villa on its hilltop, a cypress-lined drive, vineyards',
    chapter: 'Hilltop Estate',
    url4096:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103249_5386266d-8f7e-4c97-94fc-b062cefcfa59.8faffc69f496e4debdd710671edc619532e9d0ffcf0af30af5cb6d4527b1ad4f.png&w=4096&q=74',
    water: null,
  },
  {
    index: 19,
    id: 20,
    title: 'Hilltop Estate',
    description: 'The whole villa on its hill: wings, terracotta roofs, olive and cypress trees, garden steps',
    chapter: 'Hilltop Estate',
    url4096:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103243_ad090375-a654-4851-83b4-b26b90eb27a9.c20bc1fa80f64f1ad336ecccdf5310128a82e4bb437c0e94f17d511bcc4e274f.png&w=4096&q=74',
    water: null,
  },
  {
    index: 20,
    id: 21,
    title: 'Villa Aeris',
    description: "The villa's entrance front: open oak doors, arched windows, old olive trees",
    chapter: 'Hilltop Estate',
    url4096:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103236_99475e3a-d4ab-47ca-9945-f4b21aafe62e.065f0039bffc1ab74730bf462418842af5a34e2fbae61f527a125293107a4569.png&w=4096&q=74',
    water: null,
  },
  {
    index: 21,
    id: 22,
    title: 'Front Door',
    description: 'The front door wide open, lanterns, potted olive and lemon trees, the hall inside',
    chapter: 'Hilltop Estate',
    url4096:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103223_6002d5b4-d51c-450c-87c1-44d5090bc5d4.9bc66429a612d621eb0c41221100b8027d8db0231bfbf6056d632f6ca8e9207c.png&w=4096&q=74',
    water: null,
  },
  {
    index: 22,
    id: 23,
    title: 'Entrance Hall',
    description: 'The entrance hall: limestone floor, stone stair with iron balustrade, hanging lanterns',
    chapter: 'Hilltop Estate',
    url4096:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103216_3b404b5b-581b-417d-a05a-26545aa2f8bb.563cae22dc1bdb146848414e5136f84b815a9878b2091c7c6bc916b8740cb5e0.png&w=4096&q=74',
    water: null,
  },
  {
    index: 23,
    id: 24,
    title: 'Courtyard Door',
    description: 'A tall stone doorway with heavy wooden leaves, the courtyard through it',
    chapter: 'Hilltop Estate',
    url4096:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103209_4170fd84-8e5c-47c9-b789-1f2d154d103a.f2e0f08b4230f4dbc7b8fc250295c9d88495baaddfd53a725369554cf5bc02b4.png&w=4096&q=74',
    water: null,
  },
  {
    index: 24,
    id: 25,
    title: 'The Courtyard',
    description: 'The courtyard: reflecting pool with stepping stones, olive trees, stone arches',
    chapter: 'Hilltop Estate',
    url4096:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103203_50a076f1-d8f7-40e4-ab36-0eb82f5fdbc9.116cbbde90a17ede5704100456896343237b0cda7696310feb04d9e04f9975c5.png&w=4096&q=74',
    water: null,
  },
  {
    index: 25,
    id: 26,
    title: 'The Loggia',
    description: 'A limestone loggia opening with jasmine and iron lanterns, the garden salon inside',
    chapter: 'Hilltop Estate',
    url4096:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103155_bc51a92b-9f5f-4af0-9fc6-84abfc30e1ca.24a7e1cea248c88bd56419b7619ce1db324349720799128b47a9a1898e0b1fa9.png&w=4096&q=74',
    water: null,
  },
  {
    index: 26,
    id: 27,
    title: 'Garden Salon',
    description: 'The garden salon: vaulted plaster ceiling, cream sofas, travertine table, open steel doors',
    chapter: 'Hilltop Estate',
    url4096:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103149_9c415bc5-709e-42e1-9ad3-5266a1a14cc6.cec9755c9e7b73f9212092dbbc0716c591380b7ea6d1a1d7aed4cff9d0ad6225.png&w=4096&q=74',
    water: null,
  },
  {
    index: 27,
    id: 28,
    title: 'Garden Doors',
    description: 'Steel-framed glass doors folded open onto the garden',
    chapter: 'Water Pavilion',
    url4096:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103140_fce451c0-31d1-43c6-899f-b186b84224e3.b6b486a4dd3f5e09b0985d77506799e516b8871ada3a991c752678b0677158b7.png&w=4096&q=74',
    water: null,
  },
  {
    index: 28,
    id: 29,
    title: 'Terraced Garden',
    description: 'The terraced garden: stone steps down to the water, bougainvillea, lavender, cypress',
    chapter: 'Water Pavilion',
    url4096:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103134_58cdac9d-4ee1-404d-9d77-da1eec44a0b5.cfa4454e6b5afeddc7d0ca0f7b2fd783ac703d8846c7531c5803181ab0788e46.png&w=4096&q=74',
    water: null,
  },
  {
    index: 29,
    id: 30,
    title: 'The Jetty',
    description: 'A lantern-lit timber jetty over calm water to a glass pavilion',
    chapter: 'Water Pavilion',
    url4096:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103127_bb602cee-b9e9-4d89-9923-d93125f25a0b.75fd6e7123b61ba4f43dd4548837cf87a5461c4262b8e910d0c0fc5a32b55060.png&w=4096&q=74',
    water: null,
  },
  {
    index: 30,
    id: 31,
    title: 'Water Pavilion',
    description: "The pavilion's open sliding doors, its lounge inside",
    chapter: 'Water Pavilion',
    url4096:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103116_5b7a60c4-e3a1-4f13-82fc-37c5a6da17fd.afd28714cdcf654ce94fcc08e1f121975f0492bdcc64ee5e22f49a1d8c8ed594.png&w=4096&q=74',
    water: null,
  },
  {
    index: 31,
    id: 32,
    title: 'Pavilion Lounge',
    description: 'The over-water pavilion lounge: timber ceiling, linen sofas, a square sea window',
    chapter: 'Water Pavilion',
    url4096:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103107_57e9046f-b610-4bb7-9c04-b3913e47664c.b7fd69581b6795aa6e08d328111a4aa018e06a529704855abd447603fa5b6a41.png&w=4096&q=74',
    water: null,
  },
  {
    index: 32,
    id: 33,
    title: 'Sea Window',
    description: 'The timber-lined sea window close up; through it, open sea and the city on the horizon',
    chapter: 'The Crossing',
    url4096:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_103100_88dafdaa-1c9d-4ecd-a103-c126598e53c1.64513799efced4d90c8377d5a497ba892f84b488a6851ee64127e6a07b6501ae.png&w=4096&q=74',
    water: null,
  },
];

export interface ResidenceChapter {
  id: string;
  name: string;
  subtitle: string;
  location: string;
  elevation: string;
  area: string;
  pictureIndex: number;
  summary: string;
}

export const RESIDENCE_CHAPTERS: ResidenceChapter[] = [
  {
    id: 'penthouse',
    name: 'The Sky Penthouse',
    subtitle: 'Private Rooftop Terrace & Full-Floor Sanctuary',
    location: 'Tower Crown · Floors 88–90',
    elevation: '380 m above the bay',
    area: '1,420 m²',
    pictureIndex: 4,
    summary:
      'Crowned by a cantilevered infinity pool and glass lounge overlooking the harbour, descending through travertine portals, a private gallery, walnut library, and quiet sky suite.',
  },
  {
    id: 'villa',
    name: 'Villa Aeris',
    subtitle: 'Hilltop Limestone Estate & Olive Courtyard',
    location: 'South Ridge · Private Valley',
    elevation: '240 m above sea level',
    area: '2,180 m²',
    pictureIndex: 19,
    summary:
      'Set above terraced vineyards and cypress drives, Villa Aeris gathers oak-framed reception halls, a central reflecting courtyard, and a vaulted limestone loggia facing golden-hour hills.',
  },
  {
    id: 'pavilion',
    name: 'The Water Pavilion',
    subtitle: 'Over-Water Timber Retreat & Sea Window',
    location: 'Cove Reach · Private Jetty',
    elevation: 'Waterline',
    area: '640 m²',
    pictureIndex: 30,
    summary:
      'Reached by stone garden steps and a lantern-lit timber jetty, this glass-and-cedar sanctuary floats above calm coastal water, framed by a single square aperture to the distant skyline.',
  },
];

export function wrapIndex(idx: number): number {
  return ((idx % TOTAL_PICTURES) + TOTAL_PICTURES) % TOTAL_PICTURES;
}

export function ringOffset(fromIdx: number, toIdx: number): number {
  let d = ((toIdx - fromIdx) % TOTAL_PICTURES + TOTAL_PICTURES) % TOTAL_PICTURES;
  if (d > TOTAL_PICTURES / 2) d -= TOTAL_PICTURES;
  return d;
}
