import { eq, inArray } from "drizzle-orm";
import { db } from "@/lib/db";
import { services, settings } from "@/lib/db/schema";

const PREPARED_KEY = "service_menu_2027_prepared";
const ACTIVATED_KEY = "service_menu_2027_activated";
const EFFECTIVE_DATE = "2027-01-01";

const LEGACY_SERVICE_SLUGS = ["sac-kesimi", "sakal", "sac-sakal", "cocuk", "sac-bakimi", "vip"];
const LEGACY_SERVICE_NAMES = ["klasik sac kesimi", "sakal tasarimi", "vip deneyim"];

const MENU_2027 = [
  {
    name: "Saç Kesimi",
    slug: "sac-kesimi-2027",
    description: "Yüz hatlarınıza ve tarzınıza uygun, profesyonel saç kesimi ve şekillendirme.",
    duration: 30,
    price: 800,
    image: "https://images.unsplash.com/photo-1622286342621-4bd786c2447c?w=1000&h=700&fit=crop&auto=format&q=80",
    popular: true,
    sortOrder: 1,
  },
  {
    name: "Sakal Kesimi",
    slug: "sakal-kesimi-2027",
    description: "Yüz şeklinize uygun sakal kesimi, hat belirleme ve özenli bitiriş.",
    duration: 20,
    price: 400,
    image: "https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=1000&h=700&fit=crop&auto=format&q=80",
    popular: true,
    sortOrder: 2,
  },
  {
    name: "Çocuk Saç Kesimi (0-14 Yaş)",
    slug: "cocuk-sac-kesimi-2027",
    description: "0-14 yaş arası çocuklar için rahat ve özenli saç kesimi.",
    duration: 30,
    price: 500,
    image: "https://images.unsplash.com/photo-1503951914875-0ac311b30ba9?w=1000&h=700&fit=crop&auto=format&q=80",
    popular: false,
    sortOrder: 3,
  },
  {
    name: "Saç-Sakal-Ağda-Yıkama-Fön",
    slug: "sac-sakal-agda-yikama-fon-2027",
    description: "Saç ve sakal kesimi, ağda, yıkama ve fönü bir arada sunan kapsamlı bakım paketi.",
    duration: 90,
    price: 1200,
    image: "https://images.unsplash.com/photo-1599351431202-1e0f0137899a?w=1000&h=700&fit=crop&auto=format&q=80",
    popular: true,
    sortOrder: 4,
  },
  {
    name: "Ağda",
    slug: "agda-2027",
    description: "İhtiyaç duyulan bölgeler için temiz ve dikkatli ağda uygulaması.",
    duration: 15,
    price: 200,
    image: "https://images.unsplash.com/photo-1599351431202-1e0f0137899a?w=1000&h=700&fit=crop&auto=format&q=80",
    popular: false,
    sortOrder: 5,
  },
  {
    name: "Fön",
    slug: "fon-2027",
    description: "Saç tipinize uygun şekillendirme ve profesyonel fön uygulaması.",
    duration: 25,
    price: 250,
    image: "https://images.unsplash.com/photo-1622286342621-4bd786c2447c?w=1000&h=700&fit=crop&auto=format&q=80",
    popular: false,
    sortOrder: 6,
  },
  {
    name: "Cilt Bakımı",
    slug: "cilt-bakimi-2027",
    description: "Cildinize uygun ürünlerle ferahlatıcı ve özenli bakım uygulaması.",
    duration: 35,
    price: 500,
    image: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=1000&h=700&fit=crop&auto=format&q=80",
    popular: false,
    sortOrder: 7,
  },
  {
    name: "Saç Bakımı",
    slug: "sac-bakimi-2027",
    description: "Saçın ihtiyacına göre profesyonel bakım ve maske uygulaması.",
    duration: 30,
    price: 500,
    image: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=1000&h=700&fit=crop&auto=format&q=80",
    popular: false,
    sortOrder: 8,
  },
  {
    name: "Saç Boyama",
    slug: "sac-boyama-2027",
    description: "Saç tonunuza ve istediğiniz görünüme uygun profesyonel renklendirme.",
    duration: 45,
    price: 500,
    image: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=1000&h=700&fit=crop&auto=format&q=80",
    popular: false,
    sortOrder: 9,
  },
  {
    name: "Sakal-Bıyık Boyama",
    slug: "sakal-biyik-boyama-2027",
    description: "Sakal ve bıyık için doğal görünümlü, özenli renk uygulaması.",
    duration: 30,
    price: 400,
    image: "https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=1000&h=700&fit=crop&auto=format&q=80",
    popular: false,
    sortOrder: 10,
  },
  {
    name: "Keratin-Botoks",
    slug: "keratin-botoks-2027",
    description: "Saçın daha bakımlı ve pürüzsüz görünmesine yardımcı profesyonel uygulama.",
    duration: 90,
    price: 1000,
    image: "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=1000&h=700&fit=crop&auto=format&q=80",
    popular: false,
    sortOrder: 11,
  },
] as const;

function istanbulDate() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Istanbul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((item) => item.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

function normalizeServiceName(name: string) {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("tr-TR")
    .replace(/ı/g, "i")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

const REPLACED_SERVICE_NAMES = new Set([
  ...MENU_2027.map((service) => normalizeServiceName(service.name)),
  ...LEGACY_SERVICE_NAMES,
]);

async function prepareMenu() {
  const prepared = await db.select().from(settings).where(eq(settings.key, PREPARED_KEY)).limit(1);
  if (prepared[0]) return;

  await db.transaction(async (tx) => {
    const enabled = istanbulDate() >= EFFECTIVE_DATE;
    for (const service of MENU_2027) {
      await tx
        .insert(services)
        .values({ ...service, enabled, createdAt: new Date().toISOString() })
        .onConflictDoUpdate({
          target: services.slug,
          set: {
            name: service.name,
            description: service.description,
            duration: service.duration,
            price: service.price,
            image: service.image,
            popular: service.popular,
            enabled,
            sortOrder: service.sortOrder,
          },
        });
    }

    await tx.insert(settings).values({ key: PREPARED_KEY, value: "1" }).onConflictDoNothing();
  });
}

async function activateMenu() {
  const activated = await db.select().from(settings).where(eq(settings.key, ACTIVATED_KEY)).limit(1);
  if (activated[0] || istanbulDate() < EFFECTIVE_DATE) return;

  await db.transaction(async (tx) => {
    await tx.update(services).set({ enabled: true }).where(inArray(services.slug, MENU_2027.map((item) => item.slug)));
    const existingServices = await tx.select({ id: services.id, slug: services.slug, name: services.name }).from(services);
    const replacedIds = existingServices
      .filter(
        (service) =>
          !MENU_2027.some((menuItem) => menuItem.slug === service.slug) &&
          (LEGACY_SERVICE_SLUGS.includes(service.slug) || REPLACED_SERVICE_NAMES.has(normalizeServiceName(service.name)))
      )
      .map((service) => service.id);
    if (replacedIds.length > 0) {
      await tx.update(services).set({ enabled: false }).where(inArray(services.id, replacedIds));
    }
    await tx.insert(settings).values({ key: ACTIVATED_KEY, value: "1" }).onConflictDoNothing();
  });
}

let preparationPromise: Promise<void> | null = null;
let activationPromise: Promise<void> | null = null;

/** Stages the 2027 tariff in admin and publishes it on its stated effective date. */
export async function ensure2027ServiceMenu() {
  if (!preparationPromise) {
    preparationPromise = prepareMenu().catch((error) => {
      preparationPromise = null;
      throw error;
    });
  }
  await preparationPromise;

  if (istanbulDate() >= EFFECTIVE_DATE && !activationPromise) {
    activationPromise = activateMenu().catch((error) => {
      activationPromise = null;
      throw error;
    });
  }
  if (activationPromise) await activationPromise;
}
