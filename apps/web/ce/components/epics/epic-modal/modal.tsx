/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import React from "react";
import { observer } from "mobx-react";
import { useTranslation } from "@plane/i18n";
import type { TIssue } from "@plane/types";
import { EIssuesStoreType } from "@plane/types";
import { IssueModalProvider } from "@/plane-web/components/issues/issue-modal/provider";
import { CreateUpdateIssueModalBase } from "@/components/issues/issue-modal/base";

export interface EpicModalProps {
  data?: Partial<TIssue>;
  isOpen: boolean;
  onClose: () => void;
  beforeFormSubmit?: () => Promise<void>;
  onSubmit?: (res: TIssue) => Promise<void>;
  fetchIssueDetails?: boolean;
  primaryButtonText?: {
    default: string;
    loading: string;
  };
  isProjectSelectionDisabled?: boolean;
}

export const CreateUpdateEpicModal = observer(function CreateUpdateEpicModal(props: EpicModalProps) {
  const { t } = useTranslation();

  if (!props.isOpen) return null;

  return (
    <IssueModalProvider dataForPreload={props.data}>
      <CreateUpdateIssueModalBase
        {...props}
        storeType={EIssuesStoreType.EPIC}
        preserveStoreType
        modalTitle={props.data?.id ? t("epic.label", { count: 1 }) : t("epic.new")}
        primaryButtonText={
          props.primaryButtonText ?? {
            default: props.data?.id ? t("update") : t("save"),
            loading: props.data?.id ? t("updating") : t("epic.adding"),
          }
        }
      />
    </IssueModalProvider>
  );
});
