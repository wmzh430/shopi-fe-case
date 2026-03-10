import { gql } from '@apollo/client'

export const USER_LOGIN_V1 = gql`
  mutation UserLoginV1($email: String!, $password: String!) {
    userLogin(email: $email, password: $password) {
      token
      user {
        id
        email
        name
      }
    }
  }
`

export const CREATE_USER_V1 = gql`
  mutation CreateUserV1($email: String!, $password: String!) {
    createUser(email: $email, password: $password) {
      token
      user {
        id
        email
        name
      }
    }
  }
`

export const ADD_REVIEW_V1 = gql`
  mutation AddProductReviewV1($product: ID!, $review: String!, $rating: Int!, $isImages: Boolean!) {
    addProductReview(product: $product, review: $review, rating: $rating, isImages: $isImages) {
      id
      review
      rating
      createdAt
      user {
        id
        email
        name
      }
    }
  }
`
