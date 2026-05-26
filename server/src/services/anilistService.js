import axios from 'axios';

const ANILIST_API_URL = 'https://graphql.anilist.co';

export const queryAniList = async (query, variables = {}) => {
  try {
    const { data } = await axios.post(
      ANILIST_API_URL,
      { query, variables },
      {
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
      }
    );
    return data.data;
  } catch (error) {
    console.error('AniList API Error:', error.response?.data || error.message);
    throw error;
  }
};

export const getTrendingAnime = async (page = 1, perPage = 20) => {
  const query = `
    query ($page: Int, $perPage: Int) {
      Page(page: $page, perPage: $perPage) {
        media(sort: TRENDING_DESC, type: ANIME) {
          id
          title {
            romaji
            english
            native
          }
          coverImage {
            extraLarge
            large
          }
          bannerImage
          averageScore
          episodes
          status
          format
        }
      }
    }
  `;
  const variables = { page, perPage };
  return await queryAniList(query, variables);
};

export const getAnimeDetails = async (id) => {
  const query = `
    query ($id: Int) {
      Media(id: $id, type: ANIME) {
        id
        title {
          romaji
          english
          native
        }
        description
        coverImage {
          extraLarge
          large
        }
        bannerImage
        averageScore
        episodes
        duration
        genres
        status
        format
        season
        seasonYear
        trailer {
          id
          site
        }
        characters(sort: ROLE, perPage: 10) {
          edges {
            role
            node {
              id
              name {
                full
              }
              image {
                large
              }
            }
          }
        }
        recommendations(sort: RATING_DESC, perPage: 10) {
          nodes {
            mediaRecommendation {
              id
              title {
                romaji
                english
              }
              coverImage {
                large
              }
            }
          }
        }
      }
    }
  `;
  return await queryAniList(query, { id: parseInt(id) });
};

export const searchAnime = async (search, page = 1, perPage = 20) => {
  const query = `
    query ($search: String, $page: Int, $perPage: Int) {
      Page(page: $page, perPage: $perPage) {
        media(search: $search, type: ANIME, sort: SEARCH_MATCH) {
          id
          title {
            romaji
            english
          }
          coverImage {
            large
          }
          averageScore
          format
        }
      }
    }
  `;
  const variables = { search, page, perPage };
  return await queryAniList(query, variables);
};
