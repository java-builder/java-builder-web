import { MetadataRoute } from 'next';
import { parseApiDate } from '@/utils/dateUtils';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://javabuilder.vn';
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/java-builder';

interface BlogItem {
  slug: string;
  createdAt: string;
}

interface CourseItem {
  slug: string;
  createdAt: string;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/courses`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.95,
    },
    {
      url: `${SITE_URL}/challenges`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/interview`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/roadmap`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/architecture`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/mentor`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/pricing`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/blogs`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/qna`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/documents`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/about`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/contact`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/terms`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${SITE_URL}/privacy-policy`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${SITE_URL}/complaints`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${SITE_URL}/pricing-policy`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${SITE_URL}/payment-policy`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${SITE_URL}/refund-policy`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
  ];

  try {
    const blogsResponse = await fetch(`${API_URL}/api/v1/blogs?page=1&size=1000`, {
      next: { revalidate: 3600 },
    });
    const blogsData = await blogsResponse.json();
    const blogs: BlogItem[] = blogsData?.data?.data || [];

    const blogPages: MetadataRoute.Sitemap = blogs.map((blog) => ({
      url: `${SITE_URL}/blogs/${blog.slug}`,
      lastModified: parseApiDate(blog.createdAt) || new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    }));

    const coursesResponse = await fetch(`${API_URL}/api/v1/courses?page=1&size=1000`, {
      next: { revalidate: 3600 },
    });
    const coursesData = await coursesResponse.json();
    const courses: CourseItem[] = coursesData?.data?.data || [];

    const coursePages: MetadataRoute.Sitemap = courses.map((course) => ({
      url: `${SITE_URL}/courses/${course.slug}`,
      lastModified: parseApiDate(course.createdAt) || new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.85,
    }));

    let qnaPages: MetadataRoute.Sitemap = [];
    try {
      const qnaResponse = await fetch(`${API_URL}/api/v1/posts?page=1&size=1000`, {
        next: { revalidate: 3600 },
      });
      const qnaData = await qnaResponse.json();
      const posts: { slug: string; createdAt: string }[] = qnaData?.data?.data || [];
      qnaPages = posts.map((post) => ({
        url: `${SITE_URL}/qna/${post.slug}`,
        lastModified: parseApiDate(post.createdAt) || new Date(),
        changeFrequency: 'weekly' as const,
        priority: 0.8,
      }));
    } catch {
      // Ignore Q&A sitemap error if endpoint fails
    }

    let challengePages: MetadataRoute.Sitemap = [];
    try {
      const challengeResponse = await fetch(`${API_URL}/api/v1/challenges?status=ACTIVE&page=1&size=1000`, {
        next: { revalidate: 3600 },
      });
      const challengeData = await challengeResponse.json();
      const challenges: { slug: string; createdAt?: string }[] = challengeData?.data?.data || challengeData?.data || [];
      challengePages = challenges
        .filter((c) => Boolean(c?.slug))
        .map((challenge) => ({
          url: `${SITE_URL}/challenges/${challenge.slug}`,
          lastModified: (challenge.createdAt && parseApiDate(challenge.createdAt)) || new Date(),
          changeFrequency: 'weekly' as const,
          priority: 0.85,
        }));
    } catch {
      // Ignore challenge sitemap error if endpoint fails
    }

    let interviewPages: MetadataRoute.Sitemap = [];
    try {
      const topicResponse = await fetch(`${API_URL}/api/v1/interview-topics`, {
        next: { revalidate: 3600 },
      });
      const topicData = await topicResponse.json();
      const topics: { slug: string; updatedAt?: string; createdAt?: string }[] = topicData?.data?.data || topicData?.data || [];
      interviewPages = topics
        .filter((t) => Boolean(t?.slug))
        .map((topic) => ({
          url: `${SITE_URL}/interview/${topic.slug}`,
          lastModified: (topic.updatedAt && parseApiDate(topic.updatedAt)) || (topic.createdAt && parseApiDate(topic.createdAt)) || new Date(),
          changeFrequency: 'weekly' as const,
          priority: 0.8,
        }));
    } catch {
      // Ignore interview sitemap error if endpoint fails
    }

    return [...staticPages, ...blogPages, ...coursePages, ...qnaPages, ...challengePages, ...interviewPages];
  } catch (error) {
    console.error('Error generating sitemap:', error);
    return staticPages;
  }
}
