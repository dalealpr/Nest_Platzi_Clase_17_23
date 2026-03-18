import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Post } from './entities/post.entity';
import { CreatePostDto, UpdatePostDto } from './post.dto';

@Injectable()
export class PostService {
  constructor(
    @InjectRepository(Post)
    private postRepository: Repository<Post>,
  ) {}

  async getAllPosts() {
    return await this.postRepository.find({
      relations: ['user.profile'],
    });
  }

  async getPostById(id: number) {
    return await this._findOne(id);
  }

  async create(body: CreatePostDto) {
    try {
      const newPost = await this.postRepository.save({
        ...body,
        user: { id: body.userId },
      });
      return this._findOne(newPost.id);
    } catch (error) {
      throw new BadRequestException('Error creating post', error);
    }
  }

  async update(id: number, changes: UpdatePostDto) {
    try {
      const post = await this._findOne(id);
      const updatedPost = this.postRepository.merge(post, changes);
      return await this.postRepository.save(updatedPost);
    } catch (error) {
      throw new BadRequestException('Error updating post', error);
    }
  }

  async delete(id: number) {
    await this._findOne(id);
    try {
      await this.postRepository.delete(id);
      return { message: `Post id:${id} deleted` };
    } catch (error) {
      throw new BadRequestException('Error deleting post', error);
    }
  }

  private async _findOne(id: number) {
    const post = await this.postRepository.findOne({
      where: { id },
      relations: ['user.profile'],
    });
    if (!post) {
      throw new NotFoundException(`Post with id: ${id} not found`);
    }
    return post;
  }
}
