import * as cdk from 'aws-cdk-lib';
import * as ecr from 'aws-cdk-lib/aws-ecr';
import { Construct } from 'constructs';
import { EcrStackBase, EcrStackBaseProps } from '@nagiyu/infra-common';

export interface EcrStackProps extends cdk.StackProps {
  environment: string;
}

/**
 * Tools サービス用の ECR スタック
 */
export class EcrStack extends EcrStackBase {
  constructor(scope: Construct, id: string, props: EcrStackProps) {
    const { environment, ...stackProps } = props;

    const baseProps: EcrStackBaseProps = {
      ...stackProps,
      serviceName: 'tools',
      environment: environment as 'dev' | 'prod',
    };

    super(scope, id, baseProps);

    // dev はスタックを消すときにリポジトリも消すが、イメージが残っていると削除が失敗する。
    // 基底のスタックはこの設定を持たないので、ここで足す。prod のテンプレートは変えない
    if (environment !== 'prod') {
      (this.repository.node.defaultChild as ecr.CfnRepository).emptyOnDelete = true;
    }
  }
}
